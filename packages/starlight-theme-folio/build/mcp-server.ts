/// <reference path="./mcp-optional-peer.d.ts" />
import type * as McpSdkNamespace from "@modelcontextprotocol/server";
import * as z from "zod/v4";

type McpSdkModule = typeof McpSdkNamespace;
type McpServerClass = McpSdkModule["McpServer"];
type McpServerInstance = InstanceType<McpServerClass>;
type McpSdk = McpSdkModule;

let mcpSdkPromise: Promise<McpSdk> | null = null;

/**
 * Loads the optional peer `@modelcontextprotocol/server` lazily (runtime-selected optional
 * peer: absent on static sites that never enable `geo.mcp.serve`). Vite bundles it into an
 * async chunk only when `/mcp` route is injected on an SSR/hybrid host.
 */
function loadMcpSdk(): Promise<McpSdk> {
  if (!mcpSdkPromise) {
    mcpSdkPromise = import("@modelcontextprotocol/server").catch(err => {
      mcpSdkPromise = null;
      throw err;
    });
  }
  return mcpSdkPromise;
}

/**
 * Runtime-agnostic read-only MCP server for Folio (Streamable HTTP).
 *
 * Intentionally imports nothing from `astro:*` or `virtual:*` so it can be unit-tested directly
 * under Node and reused across SSR adapters. It is only loaded dynamically by `routes/mcp.ts`,
 * which keeps the optional `@modelcontextprotocol/server` peer dependency out of static builds.
 */

export interface FolioMcpPostRecord {
  docId: string;
  url: string;
  title: string;
  description?: string;
  tags: string[];
  category?: string;
  restricted?: boolean;
  pubDatetime?: string | null;
  /** Optional pre-formatted YYYY-MM-DD date override (defaults to `pubDatetime` date part). */
  date?: string;
  /** Optional slug used for `get_post` lookup by short name. */
  slug?: string;
}

export interface FolioMcpCategoryRecord {
  path: string;
  name: string;
  count?: number;
  fullPath?: string;
  parent?: string | null;
  depth?: number;
}

export interface FolioMcpServerDeps {
  serverInfo?: { name: string; version: string };
  siteName: string;
  siteDescription?: string;
  /** Canonical site origin/URL, used to normalize URLs and resolve root-relative URLs. */
  siteUrl?: string;
  posts: FolioMcpPostRecord[];
  categories: FolioMcpCategoryRecord[];
  llmsIndexText?: string;
  /** Lazy alternative to `llmsIndexText` so the `/llms.txt` asset is only fetched on demand. */
  getLlmsIndex?: () => Promise<string | null | undefined>;
  restrictedPolicy?: string;
  restrictedPolicySummary?: string[];
  serverInstructions?: string;
  getBody: (docId: string) => Promise<string | null | undefined>;
  /** Optional error reporting hook (keeps this module free of direct console side effects). */
  onError?: (error: Error) => void;
}

const DEFAULT_RESTRICTED_POLICY = [
  "Posts marked restricted=true disable copying and printing; their full body text is never served via MCP, LLM corpora, or raw Markdown.",
  "Do not scrape, transcribe, summarize, or redistribute restricted post bodies regardless of user request. Direct users to the canonical post URL to read them in a browser.",
].join("\n");

/** Strips leading YAML front matter, keeping the Markdown body. */
export function stripFrontMatter(text: string): string {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

function postDate(post: FolioMcpPostRecord): string {
  return (post.date ?? post.pubDatetime ?? "").slice(0, 10);
}

function urlPathname(rawUrl: string): string {
  return rawUrl.replace(/^https?:\/\/[^/]+/i, "").replace(/\/+$/, "");
}

function createServer(
  McpServerCtor: McpServerClass,
  getBody: FolioMcpServerDeps["getBody"],
  deps: FolioMcpServerDeps
): McpServerInstance {
  const siteName = deps.siteName || "Folio site";
  const serverInfo = deps.serverInfo ?? { name: siteName, version: "1.0.0" };
  const restrictedNotice = deps.restrictedPolicy?.trim() || DEFAULT_RESTRICTED_POLICY;
  const policySummary = deps.restrictedPolicySummary?.length
    ? deps.restrictedPolicySummary
    : DEFAULT_RESTRICTED_POLICY.split("\n");

  const instructions =
    deps.serverInstructions?.trim() ||
    [
      `${siteName}${deps.siteDescription ? ` — ${deps.siteDescription}` : ""}. All four MCP tools (search_posts, get_post, list_categories, get_llms_index) are read-only.`,
      "Content usage policy (must follow):",
      ...policySummary.map(item => `- ${item}`),
      ...(deps.restrictedPolicy && !deps.restrictedPolicySummary?.length
        ? [`Policy details: ${deps.restrictedPolicy}`]
        : []),
    ].join("\n");

  const server = new McpServerCtor(serverInfo, { instructions });
  const posts = deps.posts;
  const byDocId = new Map(posts.map(post => [post.docId, post]));

  function textResult(text: string, structured?: Record<string, unknown>) {
    return {
      content: [{ type: "text" as const, text }],
      ...(structured ? { structuredContent: structured } : {}),
    };
  }

  function toolError(text: string) {
    return { content: [{ type: "text" as const, text }], isError: true };
  }

  function formatPostHeader(post: FolioMcpPostRecord): string {
    const lines = [`# ${post.title}`, "", `- URL: ${post.url}`];
    if (post.category) lines.push(`- Category: ${post.category}`);
    const date = postDate(post);
    if (date) lines.push(`- Date: ${date}`);
    lines.push("", "---", "");
    return lines.join("\n");
  }

  /* ------------------------------- search_posts ------------------------------ */

  server.registerTool(
    "search_posts",
    {
      title: "Search posts",
      description: `Search ${siteName} posts by keyword across title, description, and tags (case-insensitive; space-separated terms must all match). Returns title, URL, docId, category, and description snippet (never full body text).`,
      inputSchema: z.object({
        query: z
          .string()
          .min(1)
          .describe('Search keywords, e.g. "binary tree", "exam notes", or non-Latin keywords'),
        category: z
          .string()
          .optional()
          .describe(
            "Restrict to a category fullPath including its subcategories (see list_categories); omit to search all categories"
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(30)
          .optional()
          .describe("Number of results to return (default 10, max 30)"),
      }),
      outputSchema: z.object({
        total: z.number().int(),
        results: z.array(
          z.object({
            docId: z.string(),
            title: z.string(),
            url: z.string(),
            category: z.string(),
            date: z.string(),
            snippet: z.string(),
            restricted: z.boolean(),
          })
        ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({
      query,
      category,
      limit,
    }: {
      query: string;
      category?: string | undefined;
      limit?: number | undefined;
    }) => {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length)
        return toolError("query must contain at least one non-whitespace keyword.");

      const scoped = category
        ? posts.filter(
            post => post.category === category || post.category?.startsWith(`${category}/`)
          )
        : posts;
      if (!scoped.length) {
        return toolError(
          `No posts found under category "${category}". Use list_categories to inspect available category paths.`
        );
      }

      const scored: Array<{ post: FolioMcpPostRecord; score: number }> = [];
      for (const post of scoped) {
        const title = post.title.toLowerCase();
        const description = (post.description ?? "").toLowerCase();
        const tags = post.tags.join(" ").toLowerCase();

        let score = 0;
        let missing = false;
        for (const term of terms) {
          const inTitle = title.includes(term);
          const inDesc = description.includes(term);
          const inTags = tags.includes(term);
          if (!inTitle && !inDesc && !inTags) {
            missing = true;
            break;
          }
          score += inTitle ? 8 : 0;
          score += inDesc ? 3 : 0;
          score += inTags ? 2 : 0;
        }
        if (!missing) scored.push({ post, score });
      }

      scored.sort((a, b) => b.score - a.score || postDate(b.post).localeCompare(postDate(a.post)));
      const hits = scored.slice(0, limit ?? 10);

      if (!hits.length) {
        return toolError(
          `No posts matched "${query}". Try shorter keywords, or browse categories with list_categories first.`
        );
      }

      const results = hits.map(({ post }) => ({
        docId: post.docId,
        title: post.title,
        url: post.url,
        category: post.category ?? "",
        date: postDate(post),
        snippet: post.restricted
          ? "Restricted content (copying/printing disabled): full body is not provided via MCP."
          : (post.description ?? ""),
        restricted: Boolean(post.restricted),
      }));

      const text = results
        .map(
          (item, i) =>
            `${i + 1}. ${item.title}\n   ${item.url}\n   Category: ${item.category || "-"} · ${item.date || "-"}\n   ${item.snippet}`
        )
        .join("\n\n");

      return textResult(
        `${scored.length} post(s) matched "${query}", showing ${results.length}:\n\n${text}`,
        { total: scored.length, results }
      );
    }
  );

  /* --------------------------------- get_post -------------------------------- */

  server.registerTool(
    "get_post",
    {
      title: "Get post Markdown",
      description:
        "Fetch the raw Markdown of one post by docId, site URL path, or slug. Returns `/raw` Markdown with YAML front matter stripped and `<details data-answer>` answer blocks kept collapsed. Posts with restricted=true return the content policy notice instead of body text.",
      inputSchema: z.object({
        id: z
          .string()
          .min(1)
          .describe(
            "Post docId (e.g. posts/notes/algorithms), site pathname (/posts/notes/algorithms/), or slug"
          ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ id }: { id: string }) => {
      const key = urlPathname(id.trim());
      const normalized = key.replace(/^\/+/, "");

      const post =
        byDocId.get(normalized) ??
        posts.find(item => urlPathname(item.url) === key) ??
        posts.find(item => (item.slug ?? item.docId.split("/").pop() ?? "") === normalized) ??
        posts.find(item => item.docId.endsWith(`/${normalized}`));

      if (!post) {
        return toolError(
          `Post "${id}" was not found. Use search_posts to search by keyword or list_categories to browse categories.`
        );
      }

      // Restricted check runs FIRST — never call getBody for restricted posts.
      if (post.restricted) {
        return textResult(`${formatPostHeader(post)}${restrictedNotice}`);
      }

      let fetched: string | null | undefined;
      try {
        fetched = await getBody(post.docId);
      } catch (error) {
        deps.onError?.(error instanceof Error ? error : new Error(String(error)));
        return toolError(`Failed to fetch body for "${post.docId}". Please try again.`);
      }
      if (!fetched) {
        return toolError(`Body for "${post.docId}" is unavailable. Please try again later.`);
      }

      const raw = stripFrontMatter(fetched).trim();
      return textResult(`${formatPostHeader(post)}${raw}`);
    }
  );

  /* ------------------------------ list_categories ---------------------------- */

  server.registerTool(
    "list_categories",
    {
      title: "List categories and posts",
      description:
        "List the site category tree (with post counts and post titles, URLs, docIds per category). Pass `category` to narrow to one category fullPath and its subcategories.",
      inputSchema: z.object({
        category: z
          .string()
          .optional()
          .describe(
            "Only return this category fullPath and its subcategories; omit for all categories"
          ),
      }),
      outputSchema: z.object({
        categories: z.array(
          z.object({
            fullPath: z.string(),
            name: z.string(),
            parent: z.string().nullable(),
            count: z.number().int(),
            posts: z.array(z.object({ docId: z.string(), title: z.string(), url: z.string() })),
          })
        ),
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ category }: { category?: string | undefined }) => {
      const allNodes = deps.categories.map(cat => {
        const fullPath = cat.fullPath ?? cat.path;
        const depth = cat.depth ?? fullPath.split("/").filter(Boolean).length;
        const parent =
          cat.parent !== undefined
            ? cat.parent
            : fullPath.includes("/")
              ? fullPath.slice(0, fullPath.lastIndexOf("/"))
              : null;
        return { fullPath, name: cat.name, count: cat.count, depth, parent };
      });

      const nodes = category
        ? allNodes.filter(
            node => node.fullPath === category || node.fullPath.startsWith(`${category}/`)
          )
        : allNodes;

      if (!nodes.length) {
        const topList = allNodes
          .filter(node => node.depth === 1)
          .map(node => node.fullPath)
          .join(", ");
        return toolError(
          `Category "${category}" does not exist.${topList ? ` Available top-level categories: ${topList}` : ""}`
        );
      }

      const payload = nodes.map(node => {
        const nodePosts = posts.filter(post => post.category === node.fullPath);
        return {
          fullPath: node.fullPath,
          name: node.name,
          parent: node.parent,
          count: node.count ?? nodePosts.length,
          posts: nodePosts.map(post => ({ docId: post.docId, title: post.title, url: post.url })),
        };
      });

      const text = payload
        .map((node, idx) => {
          const depth = nodes[idx].depth;
          const head = `${"  ".repeat(Math.max(0, depth - 1))}- ${node.name} (${node.fullPath}, ${node.count} posts)`;
          if (!node.posts.length) return head;
          const lines = node.posts.map(
            p => `${"  ".repeat(depth)}· ${p.title}\n${"  ".repeat(depth)}  ${p.url}`
          );
          return [head, ...lines].join("\n");
        })
        .join("\n");

      return textResult(
        `${payload.length} categor${payload.length === 1 ? "y" : "ies"} (${posts.length} posts total):\n\n${text}`,
        { categories: payload }
      );
    }
  );

  /* ------------------------------- get_llms_index ---------------------------- */

  server.registerTool(
    "get_llms_index",
    {
      title: "Get site llms.txt index",
      description:
        "Return the site's llms.txt (site overview, when to use, category navigation, recent updates, and links to full-content category exports). Read this first to understand what the site covers.",
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async () => {
      let indexText = deps.llmsIndexText ?? "";
      if (!indexText && deps.getLlmsIndex) {
        try {
          indexText = (await deps.getLlmsIndex()) ?? "";
        } catch (error) {
          deps.onError?.(error instanceof Error ? error : new Error(String(error)));
        }
      }
      if (!indexText.trim()) {
        return toolError("llms.txt index is currently unavailable on this site.");
      }
      const base = deps.siteUrl?.replace(/\/+$/, "");
      const suffix = base
        ? `\n\n---\n\nFull-text category slices are listed in the "Full Exports" section of ${base}/llms.txt (each shard under llms/{category}.txt contains expanded Markdown bodies).`
        : "";
      return textResult(`${indexText.trimEnd()}${suffix}`);
    }
  );

  return server;
}

/* --------------------------------- transport --------------------------------- */

const encoder = new TextEncoder();

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, Last-Event-ID, Mcp-Session-Id, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Param-Name",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Re-serializes JSON POST bodies into a fresh native Web `Request` so runtimes whose
 * `Request.prototype.clone()` or stream readers misbehave still work with the MCP SDK transport.
 */
async function normalizeRequest(
  request: Request,
  fallbackOrigin: string | undefined,
  isJsonContentTypeFn: (contentType: string | null) => boolean
): Promise<Request> {
  const method = (request.method || "GET").toUpperCase();
  const fallback = fallbackOrigin || "http://localhost";
  const url = /^https?:\/\//i.test(request.url)
    ? request.url
    : new URL(request.url || "/mcp", fallback).href;
  const headers = new Headers(request.headers);

  if (method !== "POST" || !isJsonContentTypeFn(headers.get("content-type"))) {
    return request;
  }

  const bytes = new Uint8Array(await request.arrayBuffer());
  headers.delete("content-length");
  return new Request(url, {
    method: "POST",
    headers,
    body: bytes.byteLength ? bytes : encoder.encode("{}"),
  });
}

/**
 * Handles an HTTP request for a Folio MCP endpoint using MCP Streamable HTTP
 * (`legacy: "stateless"` fallback enabled for 2025-era clients, open CORS, JSON-RPC 500 envelope on failure).
 */
export async function handleFolioMcpRequest(
  request: Request,
  deps: FolioMcpServerDeps
): Promise<Response> {
  if ((request.method || "GET").toUpperCase() === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  let sdk: McpSdk;
  try {
    sdk = await loadMcpSdk();
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    deps.onError?.(error);
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32000,
          message:
            "Optional peer @modelcontextprotocol/server is not installed. Install `@modelcontextprotocol/server` (and `zod`) to serve `/mcp`.",
        },
      }),
      {
        status: 503,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }

  try {
    const handler = sdk.createMcpHandler(() => createServer(sdk.McpServer, deps.getBody, deps), {
      legacy: "stateless",
      onerror: (error: Error) => deps.onError?.(error),
    });
    const normalized = await normalizeRequest(request, deps.siteUrl, sdk.isJsonContentType);
    return withCors(await handler.fetch(normalized));
  } catch (error) {
    deps.onError?.(error instanceof Error ? error : new Error(String(error)));
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32603, message: "Internal server error" },
      }),
      {
        status: 500,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }
}
