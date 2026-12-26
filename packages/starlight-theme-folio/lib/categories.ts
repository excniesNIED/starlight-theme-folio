import fs from "node:fs";
import path from "node:path";
import type { StarlightUserConfig } from "@astrojs/starlight/types";
import type { FolioCategoryNode, FolioSiteRuntime, ResolvedFolioLinkEntry } from "../options.js";
import { resolveLocaleFromDocId } from "./locale.js";

export type CategoryNode = FolioCategoryNode;

export interface ResolvedCategory {
  path: string;
  name: string;
  translations?: Record<string, string>;
  level: number;
  parentPath: string | undefined;
  children: CategoryNode[];
  node: CategoryNode;
  /** `true` when matched against a configured node in `tree`; `false` for fallback. */
  matched: boolean;
}

export interface SearchCategoryTreeItem {
  path: string;
  name: string;
  children: SearchCategoryTreeItem[];
}

export function slugifySegment(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const ascii = trimmed
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return ascii || trimmed.replace(/\s+/g, "-");
}

/** Normalize path-like transition keys so trailing slashes never break matching. */
export function normalizeTransitionKey(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) {
    const collapsed = trimmed.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
    return collapsed || "/";
  }
  return trimmed;
}

/** Stable CSS view-transition-name identifier (alphanumeric + hyphens only). */
export function toTransitionName(input: string): string {
  const normalized = normalizeTransitionKey(input);
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const slug = normalized
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return `folio-vt-${slug || "item"}-${(hash >>> 0).toString(36)}`;
}

/**
 * Returns transition names that appear more than once among `inputs`.
 * Duplicate `view-transition-name` values on the same page cause browsers to abort
 * the entire View Transition; callers should omit `transition:name` for returned keys.
 */
export function collectDuplicateTransitionNames(inputs: Iterable<string>): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const input of inputs) {
    if (!input) continue;
    const key = toTransitionName(input);
    if (seen.has(key)) duplicates.add(key);
    else seen.add(key);
  }
  return [...duplicates];
}

export function resolveCategoryName(
  node: { name?: string; path: string; translations?: Record<string, string> },
  lang?: string
): string {
  if (lang && node.translations) {
    if (node.translations[lang]) return node.translations[lang];
    const lower = lang.toLowerCase();
    const baseLang = lower.split("-")[0];
    for (const [k, v] of Object.entries(node.translations)) {
      if (k.toLowerCase() === lower) return v;
    }
    for (const [k, v] of Object.entries(node.translations)) {
      const kLower = k.toLowerCase();
      if (kLower === baseLang || kLower.startsWith(`${baseLang}-`)) {
        return v;
      }
    }
  }
  return node.name?.trim() || node.path;
}

const indexCache = new WeakMap<CategoryNode[], Map<string, ResolvedCategory>>();

export function buildCategoryIndex(tree: CategoryNode[]): Map<string, ResolvedCategory> {
  const cached = indexCache.get(tree);
  if (cached) return cached;

  const index = new Map<string, ResolvedCategory>();
  const walk = (nodes: CategoryNode[], level: number, parentPath: string | undefined) => {
    for (const node of nodes) {
      const seg = slugifySegment(node.path);
      const fullPath = parentPath ? `${parentPath}/${seg}` : seg;
      index.set(fullPath, {
        path: fullPath,
        name: node.name?.trim() || node.path,
        translations: node.translations,
        level,
        parentPath,
        children: node.children ?? [],
        node,
        matched: true,
      });
      if (node.children?.length) walk(node.children, level + 1, fullPath);
    }
  };
  walk(tree, 1, undefined);
  indexCache.set(tree, index);
  return index;
}

export function findCategoryByPath(
  tree: CategoryNode[],
  fullPath: string
): ResolvedCategory | undefined {
  return buildCategoryIndex(tree).get(fullPath);
}

/** Normalizes a slash-separated category path to `slugifySegment` index keys. */
function normalizeCategoryKey(input: string): string {
  return input
    .split("/")
    .map(part => slugifySegment(part))
    .filter(Boolean)
    .join("/");
}

/**
 * Follows `node.redirectTo` chains and returns the final non-redirect category
 * full path (a key in `buildCategoryIndex`), or `undefined` when `fullPath` is
 * not in the tree, a redirect target is not a known category, or the chain is
 * cyclic. `redirectTo` values are normalized per segment via `slugifySegment`;
 * exact root-relative full paths are matched first, with parent-relative
 * fallback for sibling slugs. Non-redirect nodes return their own normalized
 * full path.
 */
export function resolveCategoryRedirectTarget(
  tree: CategoryNode[],
  fullPath: string
): string | undefined {
  const index = buildCategoryIndex(tree);
  let current = index.get(normalizeCategoryKey(fullPath));
  if (!current) return undefined;

  const visited = new Set<string>();
  while (current) {
    if (visited.has(current.path)) return undefined;
    visited.add(current.path);

    const rawTarget = current.node.redirectTo?.trim();
    if (!rawTarget) return current.path;

    const directKey = normalizeCategoryKey(rawTarget);
    if (!directKey) return undefined;
    let next = index.get(directKey);
    if (!next && current.parentPath) {
      next = index.get(`${current.parentPath}/${directKey}`);
    }
    if (!next) return undefined;
    current = next;
  }
  return undefined;
}

export interface CategoryRedirectPair {
  /** Root-relative source URL path including `basePath` (e.g. `"/categories/old"`). */
  fromPath: string;
  /** Root-relative final target URL path including `basePath` (e.g. `"/categories/new"`). */
  toPath: string;
}

/**
 * Collects Astro `redirects` entries for every `redirectTo` node, resolving
 * nested chains directly to their final target and skipping broken/cyclic chains.
 * Pass `fromPath` / `toPath` straight into `updateConfig({ redirects })`.
 */
export function collectCategoryRedirects(
  tree: CategoryNode[],
  basePath = "/categories"
): CategoryRedirectPair[] {
  const trimmedBase = basePath.trim().replace(/^\/+|\/+$/g, "");
  const cleanBase = trimmedBase ? `/${trimmedBase}` : "";
  const out: CategoryRedirectPair[] = [];

  for (const entry of buildCategoryIndex(tree).values()) {
    if (!entry.node.redirectTo?.trim()) continue;
    const target = resolveCategoryRedirectTarget(tree, entry.path);
    if (!target || target === entry.path) continue;
    out.push({
      fromPath: `${cleanBase}/${entry.path}`,
      toPath: `${cleanBase}/${target}`,
    });
  }
  return out;
}

/**
 * Category page href for a tree node: redirects to the resolved target category
 * when `redirectTo` is set, otherwise points to the node's own slugified path.
 * Returns `undefined` for unknown or broken/cyclic redirect nodes.
 */
export function getCategoryNodeHref(
  tree: CategoryNode[],
  fullPath: string,
  basePath = "/categories"
): string | undefined {
  const target = resolveCategoryRedirectTarget(tree, fullPath);
  if (!target) return undefined;
  const trimmedBase = basePath.trim().replace(/^\/+|\/+$/g, "");
  return `${trimmedBase ? `/${trimmedBase}` : ""}/${target}`;
}

export function getAllCategoryPaths(tree: CategoryNode[]): string[] {
  return [...buildCategoryIndex(tree).keys()];
}

export function getTopLevelCategories(tree: CategoryNode[]): ResolvedCategory[] {
  const index = buildCategoryIndex(tree);
  return tree
    .map(node => index.get(slugifySegment(node.path)))
    .filter(Boolean) as ResolvedCategory[];
}

export function isAncestorOrSelf(ancestorPath: string, descendantPath: string): boolean {
  if (ancestorPath === descendantPath) return true;
  return descendantPath.startsWith(`${ancestorPath}/`);
}

function normalizeCandidateSegments(
  id: string | undefined,
  contentPrefix = "",
  site?: FolioSiteRuntime
): string[] {
  if (!id) return [];
  let normalized = site
    ? resolveLocaleFromDocId(id, site).strippedId
    : id.replace(/^\/+|\/+$/g, "").replace(/\.(mdx?|markdown)$/i, "");
  if (contentPrefix) {
    const cleanPrefix = contentPrefix.replace(/^\/+|\/+$/g, "");
    if (normalized === cleanPrefix) {
      normalized = "";
    } else if (normalized.startsWith(`${cleanPrefix}/`)) {
      normalized = normalized.slice(cleanPrefix.length + 1);
    }
  }
  const parts = normalized.split("/").filter(p => p !== "" && !p.startsWith("_"));
  if (parts.length > 0 && parts[parts.length - 1] === "index") {
    parts.pop();
  }
  return parts;
}

/**
 * Two-stage document-to-category resolver:
 * 1. Strips the configured locale prefix (when `site` is passed) and `contentPrefix`.
 * 2. Performs longest-prefix matching across the full normalized segment list
 *    (supporting both nested directories like `docs/user/installation` -> `docs/user`
 *    and single-segment root sections like `use-mcp` -> `use-mcp` or `changelog` -> `changelog`).
 *
 * Unmatched paths return `fallback` with `matched: false` rather than inventing
 * bogus categories from raw path/locale segments.
 */
export function resolveCategoryFromId(
  tree: CategoryNode[],
  id: string | undefined,
  contentPrefix = "",
  fallback = { path: "others", name: "Others" },
  site?: FolioSiteRuntime
): ResolvedCategory {
  const index = buildCategoryIndex(tree);
  const segments = normalizeCandidateSegments(id, contentPrefix, site);

  let best: ResolvedCategory | undefined;
  let current = "";
  for (const seg of segments) {
    const slug = slugifySegment(seg);
    if (!slug) continue;
    current = current ? `${current}/${slug}` : slug;
    const hit = index.get(current);
    if (hit) best = hit;
  }
  if (best) return best;

  return {
    path: fallback.path,
    name: fallback.name,
    level: 1,
    parentPath: undefined,
    children: [],
    node: { path: fallback.path, name: fallback.name },
    matched: false,
  };
}

/**
 * Returns the full ordered ancestor chain `[topLevel, ..., deepest]` for a
 * document id, or `[]` if the document does not match any node in `tree`.
 */
export function resolveCategoryChainFromId(
  tree: CategoryNode[],
  id: string | undefined,
  contentPrefix = "",
  site?: FolioSiteRuntime
): ResolvedCategory[] {
  const resolved = resolveCategoryFromId(tree, id, contentPrefix, undefined, site);
  if (!resolved.matched) return [];

  const index = buildCategoryIndex(tree);
  const chain: ResolvedCategory[] = [];
  let cursor: ResolvedCategory | undefined = resolved;
  while (cursor) {
    chain.unshift(cursor);
    cursor = cursor.parentPath ? index.get(cursor.parentPath) : undefined;
  }
  return chain;
}

/**
 * Returns the localized name of the deepest configured category matching a document id,
 * or `""` when the document does not match any category in `tree`.
 */
export function resolveDeepestCategoryName(
  tree: CategoryNode[],
  id: string | undefined,
  lang?: string,
  contentPrefix = "",
  site?: FolioSiteRuntime
): string {
  const resolved = resolveCategoryFromId(tree, id, contentPrefix, undefined, site);
  if (!resolved.matched) return "";
  return resolveCategoryName(resolved.node, lang);
}

/** Serializes the category tree with localized labels for the `/search` filter UI. */
export function serializeCategoryTreeForSearch(
  tree: CategoryNode[],
  lang?: string,
  parentPath?: string
): SearchCategoryTreeItem[] {
  return tree.map(node => {
    const seg = slugifySegment(node.path);
    const fullPath = parentPath ? `${parentPath}/${seg}` : seg;
    return {
      path: fullPath,
      name: resolveCategoryName(node, lang),
      children: node.children?.length
        ? serializeCategoryTreeForSearch(node.children, lang, fullPath)
        : [],
    };
  });
}

export interface BuildSidebarOptions {
  tree: CategoryNode[];
  docsDir?: string;
  contentPrefix?: string;
  skipTopLevel?: string[];
}

export interface BuildCategorySidebarExtras {
  /** Base path of category pages used for `redirectTo` sidebar links (default `"/categories"`). */
  basePath?: string;
  /** Localized badge text for `redirectTo` items; omitted when undefined. */
  redirectBadgeLabel?: string;
}

interface ScannedDoc {
  slug: string;
  pubTime: number;
  order: number;
}

function parseSimpleFrontmatter(raw: string): Record<string, string> {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const out: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.+?)\s*$/);
    if (kv) out[kv[1]] = kv[2].replace(/^['"]|['"]$/g, "");
  }
  return out;
}

function scanDocsForTree(
  docsDir: string,
  contentPrefix: string,
  skipTopLevel: Set<string>
): ScannedDoc[] {
  const baseDir = contentPrefix ? path.join(docsDir, contentPrefix) : docsDir;
  if (!fs.existsSync(baseDir)) return [];
  const results: ScannedDoc[] = [];

  const walk = (dir: string, relParts: string[]) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith("_")) continue;
      if (relParts.length === 0 && skipTopLevel.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, [...relParts, entry.name]);
      } else if (/\.(md|mdx)$/i.test(entry.name)) {
        const raw = fs.readFileSync(full, "utf8");
        const fm = parseSimpleFrontmatter(raw);
        if (fm.draft === "true" || fm.unlisted === "true") continue;
        const baseName = entry.name.replace(/\.(md|mdx)$/i, "");
        const slugParts = [
          ...(contentPrefix ? [contentPrefix] : []),
          ...relParts,
          ...(baseName === "index" ? [] : [baseName]),
        ];
        const pubTime = fm.pubDatetime ? Date.parse(fm.pubDatetime) || 0 : 0;
        const order = fm.order ? Number(fm.order) : Number.POSITIVE_INFINITY;
        results.push({ slug: slugParts.join("/"), pubTime, order });
      }
    }
  };

  walk(baseDir, []);
  return results;
}

type SidebarItem = NonNullable<StarlightUserConfig["sidebar"]>[number];

/**
 * Generates Starlight sidebar groups from the exact same CategoryNode tree used by `/categories`.
 *
 * Optional trailing args:
 * - `links`: `placement.sidebar` entries appended under their exact matching category group.
 * - `extras`: `basePath` for category URLs and localized `redirectBadgeLabel` for `redirectTo` items.
 */
export function buildCategorySidebar(
  options: BuildSidebarOptions,
  links: readonly ResolvedFolioLinkEntry[] = [],
  extras: BuildCategorySidebarExtras = {}
): NonNullable<StarlightUserConfig["sidebar"]> {
  const docsDir = options.docsDir ?? path.resolve("src/content/docs");
  const contentPrefix = (options.contentPrefix ?? "").replace(/^\/+|\/+$/g, "");
  const skip = new Set(options.skipTopLevel ?? []);
  const docs = scanDocsForTree(docsDir, contentPrefix, skip);
  const cleanBase = (extras.basePath ?? "/categories").trim().replace(/^\/+|\/+$/g, "");
  const categoryHref = (pathKey: string): string =>
    `/${cleanBase ? `${cleanBase}/` : ""}${pathKey}`;

  const byCategory = new Map<string, ScannedDoc[]>();
  for (const doc of docs) {
    const cat = resolveCategoryFromId(options.tree, doc.slug, contentPrefix);
    const list = byCategory.get(cat.path) ?? [];
    list.push(doc);
    byCategory.set(cat.path, list);
  }

  for (const list of byCategory.values()) {
    list.sort((a, b) => {
      if (b.pubTime !== a.pubTime) return b.pubTime - a.pubTime;
      if (a.order !== b.order) return a.order - b.order;
      return a.slug.localeCompare(b.slug);
    });
  }

  const toSidebarLink = (entry: ResolvedFolioLinkEntry): SidebarItem => ({
    label: entry.title,
    link: entry.href,
    ...(entry.translations ? { translations: entry.translations } : {}),
    attrs: {
      "data-folio-link-id": entry.id,
      ...(entry.isExternal ? { "data-folio-external": "true" } : { "data-folio-mirror": "1" }),
      ...(entry.target === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {}),
    },
    ...(entry.badge ? { badge: { text: entry.badge, variant: "note" as const } } : {}),
  });

  const buildNodes = (
    nodes: CategoryNode[],
    parentPath: string | undefined,
    depth: number
  ): SidebarItem[] => {
    const out: SidebarItem[] = [];
    for (const node of nodes) {
      const seg = slugifySegment(node.path);
      const fullPath = parentPath ? `${parentPath}/${seg}` : seg;
      const label = node.name?.trim() || node.path;

      if (node.redirectTo?.trim()) {
        const target = resolveCategoryRedirectTarget(options.tree, fullPath);
        if (!target) continue;
        const item: SidebarItem = {
          label,
          link: categoryHref(target),
          ...(node.translations ? { translations: node.translations } : {}),
          ...(extras.redirectBadgeLabel
            ? {
                badge: {
                  text: extras.redirectBadgeLabel,
                  variant: "note" as const,
                },
              }
            : {}),
        };
        out.push(item);
        continue;
      }

      const childGroups = node.children?.length
        ? buildNodes(node.children, fullPath, depth + 1)
        : [];
      const directDocs = (byCategory.get(fullPath) ?? []).map(d => ({ slug: d.slug }));
      const sidebarLinks = links
        .filter(l => l.placement.sidebar && l.category === fullPath)
        .map(toSidebarLink);
      const items = [...childGroups, ...directDocs, ...sidebarLinks];
      if (items.length === 0) continue;
      out.push({
        label,
        translations: node.translations,
        collapsed: depth === 0 ? childGroups.length === 0 : true,
        items,
      });
    }
    return out;
  };

  return buildNodes(options.tree, undefined, 0);
}
