import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import folioConfig from "virtual:starlight-theme-folio/config";
import { resolveCategoryFromId, slugifySegment } from "../lib/categories.js";
import { normalizeBaseUrl } from "../lib/locale.js";
import { isBodyRestricted } from "../lib/ai-prompts.js";
import type { FolioCategoryNode } from "../options.js";
import { loadRawMarkdownText, type RawRouteProps } from "./raw-md.js";
import type {
  FolioMcpCategoryRecord,
  FolioMcpPostRecord,
  FolioMcpServerDeps,
  handleFolioMcpRequest,
} from "../build/mcp-server.js";

export const prerender = false;

const SCHEDULED_MARGIN_MS = 15 * 60 * 1000;
const basePrefix = normalizeBaseUrl(import.meta.env.BASE_URL);

type McpServerModule = { handleFolioMcpRequest: typeof handleFolioMcpRequest };
let mcpModulePromise: Promise<McpServerModule> | null = null;

function loadMcpServerModule(): Promise<McpServerModule> {
  if (!mcpModulePromise) {
    mcpModulePromise = import("../build/mcp-server.js").catch(error => {
      mcpModulePromise = null;
      throw error;
    });
  }
  return mcpModulePromise;
}

interface RawDocEntry {
  id: string;
  filePath?: string;
  body?: string;
  data: {
    title?: string;
    description?: string;
    tags?: string[];
    draft?: boolean;
    unlisted?: boolean;
    template?: string;
    contentPassword?: string;
    pubDatetime?: Date;
    modDatetime?: Date | null;
    lastUpdated?: Date | boolean;
    copyable?: boolean;
    printable?: boolean;
  };
}

interface MappedCatalog {
  posts: FolioMcpPostRecord[];
  categories: FolioMcpCategoryRecord[];
}

function postCategoryForDoc(docId: string): string {
  const categories = folioConfig.categories;
  if (categories) {
    return resolveCategoryFromId(
      categories.tree,
      docId,
      categories.contentPrefix,
      undefined,
      folioConfig.site
    ).path;
  }
  const segs = docId.split("/").filter(Boolean);
  return segs.length > 1 ? (segs[0] ?? "others") : "others";
}

function collectCategoriesTree(posts: FolioMcpPostRecord[]): FolioMcpCategoryRecord[] {
  const categoriesCfg = folioConfig.categories || null;
  const tree = categoriesCfg ? categoriesCfg.tree : [];
  const out: FolioMcpCategoryRecord[] = [];

  const walk = (nodes: FolioCategoryNode[], parentPath: string | null, depth: number): void => {
    for (const node of nodes) {
      const seg = slugifySegment(node.path);
      if (!seg) continue;
      const fullPath = parentPath ? `${parentPath}/${seg}` : seg;
      const count = posts.filter(
        p => p.category === fullPath || p.category?.startsWith(`${fullPath}/`)
      ).length;
      out.push({
        path: fullPath,
        fullPath,
        name: node.name?.trim() || seg,
        parent: parentPath,
        depth,
        count,
      });
      if (node.children?.length) walk(node.children, fullPath, depth + 1);
    }
  };

  walk(tree, null, 1);
  return out;
}

async function mapDocsToCatalog(): Promise<
  MappedCatalog & { rawPropsByDocId: Map<string, RawRouteProps> }
> {
  const rawPropsByDocId = new Map<string, RawRouteProps>();
  const rawDocs = (await getCollection("docs")) as unknown as RawDocEntry[];
  const mcpCfg = folioConfig.geo.mcp;
  const contentPrefix = mcpCfg ? mcpCfg.contentPrefix : "";

  const posts: FolioMcpPostRecord[] = [];
  const seen = new Set<string>();

  for (const doc of rawDocs) {
    const cleanId = doc.id.replace(/^\/+|\/+$/g, "");
    if (!cleanId || seen.has(cleanId)) continue;
    if (doc.data.draft === true || doc.data.unlisted === true) continue;
    if (doc.data.template === "splash") continue;
    if (typeof doc.data.contentPassword === "string" && doc.data.contentPassword.trim()) continue;
    if (
      doc.data.pubDatetime instanceof Date &&
      !Number.isNaN(doc.data.pubDatetime.getTime()) &&
      Date.now() <= doc.data.pubDatetime.getTime() - SCHEDULED_MARGIN_MS
    ) {
      continue;
    }
    if (contentPrefix && cleanId !== contentPrefix && !cleanId.startsWith(`${contentPrefix}/`)) {
      continue;
    }

    seen.add(cleanId);
    const urlPath = `/${cleanId.replace(/\/index$/, "")}/`.replace(/\/+/g, "/");
    const firstSeg = cleanId.split("/")[0] ?? "";
    const lang =
      firstSeg && Object.prototype.hasOwnProperty.call(folioConfig.site.locales, firstSeg)
        ? (folioConfig.site.locales[firstSeg]?.lang ?? firstSeg)
        : (folioConfig.site.locales.root?.lang ?? "en");
    rawPropsByDocId.set(cleanId, {
      docId: cleanId,
      filePath: doc.filePath,
      body: doc.body,
      restricted: isBodyRestricted(doc.data),
      title: doc.data.title ?? cleanId,
      url: urlPath,
      lang,
    });
    const dateSource =
      doc.data.modDatetime ??
      doc.data.pubDatetime ??
      (doc.data.lastUpdated instanceof Date ? doc.data.lastUpdated : undefined);

    posts.push({
      docId: cleanId,
      url: `${basePrefix}${urlPath}`,
      title: doc.data.title ?? cleanId,
      description: doc.data.description ?? "",
      tags: Array.isArray(doc.data.tags) ? doc.data.tags : [],
      category: postCategoryForDoc(cleanId),
      restricted: isBodyRestricted(doc.data),
      pubDatetime: doc.data.pubDatetime instanceof Date ? doc.data.pubDatetime.toISOString() : null,
      date: dateSource instanceof Date ? dateSource.toISOString().slice(0, 10) : undefined,
    });
  }

  posts.sort(
    (a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.docId.localeCompare(b.docId)
  );
  return { posts, categories: collectCategoriesTree(posts), rawPropsByDocId };
}

let cachedCatalogPromise: Promise<
  MappedCatalog & { rawPropsByDocId: Map<string, RawRouteProps> }
> | null = null;

function getMappedCatalog(): Promise<
  MappedCatalog & { rawPropsByDocId: Map<string, RawRouteProps> }
> {
  if (import.meta.env.DEV) return mapDocsToCatalog();
  if (!cachedCatalogPromise) {
    cachedCatalogPromise = mapDocsToCatalog().catch(error => {
      cachedCatalogPromise = null;
      throw error;
    });
  }
  return cachedCatalogPromise;
}

function getAssetsFetcher(locals: unknown): ((request: Request) => Promise<Response>) | undefined {
  if (!locals || typeof locals !== "object" || !("runtime" in locals)) return undefined;
  const runtime = locals.runtime;
  if (!runtime || typeof runtime !== "object" || !("env" in runtime)) return undefined;
  const env = runtime.env;
  if (!env || typeof env !== "object" || !("ASSETS" in env)) return undefined;
  const assets = env.ASSETS;
  if (!assets || typeof assets !== "object" || !("fetch" in assets)) return undefined;
  const fetchFn = assets.fetch;
  if (typeof fetchFn !== "function") return undefined;
  return async (request: Request): Promise<Response> => {
    const result: unknown = await Reflect.apply(fetchFn, assets, [request]);
    if (result instanceof Response) return result;
    throw new Error("ASSETS binding fetch returned a non-Response value");
  };
}

function buildAssetLoader(context: {
  request: Request;
  locals: unknown;
  site: URL | undefined;
}): (pathWithBase: string) => Promise<Response | null> {
  const requestOrigin = new URL(context.request.url).origin;
  const fallbackOrigin = context.site ? context.site.origin : undefined;
  const assetsFetch = getAssetsFetcher(context.locals);

  return async pathWithBase => {
    const assetUrl = new URL(pathWithBase, requestOrigin).href;
    if (assetsFetch) {
      try {
        const res = await assetsFetch(
          new Request(assetUrl, { headers: { Accept: "text/markdown" } })
        );
        if (res.ok) return res;
        return null;
      } catch {
        // Fall through to HTTP fetch below when ASSETS binding is unavailable/misconfigured.
      }
    }
    try {
      let res = await fetch(assetUrl, { headers: { Accept: "text/markdown" } });
      if (!res.ok && fallbackOrigin && fallbackOrigin !== requestOrigin) {
        res = await fetch(new URL(pathWithBase, fallbackOrigin).href, {
          headers: { Accept: "text/markdown" },
        });
      }
      return res.ok ? res : null;
    } catch {
      return null;
    }
  };
}

const handleMcp: APIRoute = async context => {
  const mcpCfg = folioConfig.geo.mcp;
  if (!mcpCfg || !mcpCfg.serve) {
    return new Response("Not Found", { status: 404 });
  }

  let mcpModule: McpServerModule;
  try {
    mcpModule = await loadMcpServerModule();
  } catch {
    return new Response(
      JSON.stringify({
        error: "mcp_unavailable",
        message:
          'The optional peer dependency "@modelcontextprotocol/server" is required for the /mcp endpoint. Install it (and zod) in your project.',
      }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }

  const { handleFolioMcpRequest } = mcpModule;
  const { posts: cachedPosts, categories, rawPropsByDocId } = await getMappedCatalog();
  const loadAsset = buildAssetLoader(context);
  const requestOrigin = new URL(context.request.url).origin;
  const siteName = mcpCfg.siteName || folioConfig.site.title || "Folio";
  const posts = cachedPosts.map(post => ({
    ...post,
    url: new URL(post.url, requestOrigin).href,
  }));

  const deps: FolioMcpServerDeps = {
    serverInfo: {
      name: mcpCfg.alias || mcpCfg.siteName || siteName,
      version: "1.0.0",
    },
    siteName,
    siteDescription: mcpCfg.description || folioConfig.site.description || undefined,
    siteUrl: `${requestOrigin}${basePrefix}`,
    posts,
    categories,
    getLlmsIndex: async () => {
      const res = await loadAsset(`${basePrefix}/llms.txt`);
      return res ? await res.text() : null;
    },
    restrictedPolicy: folioConfig.geo.restrictedPolicy,
    restrictedPolicySummary: folioConfig.geo.restrictedPolicySummary,
    getBody: async docId => {
      const rawProps = rawPropsByDocId.get(docId);
      if (rawProps && !rawProps.restricted) {
        const direct = await loadRawMarkdownText(rawProps, `${requestOrigin}/`);
        if (direct.status === 200) return direct.text;
      }
      const encodedPath = docId.split("/").map(encodeURIComponent).join("/");
      const res = await loadAsset(`${basePrefix}/raw/${encodedPath}.md`);
      if (!res) return null;
      return await res.text();
    },
  };

  return handleFolioMcpRequest(context.request, deps);
};

export const GET: APIRoute = handleMcp;
export const POST: APIRoute = handleMcp;
export const OPTIONS: APIRoute = handleMcp;
export const DELETE: APIRoute = handleMcp;
