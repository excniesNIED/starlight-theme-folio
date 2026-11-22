import fs from "node:fs";
import path from "node:path";
import type { StarlightUserConfig } from "@astrojs/starlight/types";
import type { FolioCategoryNode } from "../options.js";

export type CategoryNode = FolioCategoryNode;

export interface ResolvedCategory {
  path: string;
  name: string;
  translations?: Record<string, string>;
  level: number;
  parentPath: string | undefined;
  children: CategoryNode[];
  node: CategoryNode;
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

/** Stable CSS view-transition-name identifier (alphanumeric + hyphens only). */
export function toTransitionName(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const slug = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return `folio-vt-${slug || "item"}-${(hash >>> 0).toString(36)}`;
}

export function resolveCategoryName(
  node: { name?: string; path: string; translations?: Record<string, string> },
  lang?: string
): string {
  if (lang && node.translations) {
    if (node.translations[lang]) return node.translations[lang];
    const lower = lang.toLowerCase();
    for (const [k, v] of Object.entries(node.translations)) {
      if (k.toLowerCase() === lower || lower.startsWith(k.toLowerCase().split("-")[0])) {
        return v;
      }
    }
  }
  return node.name?.trim() || node.path;
}

export function buildCategoryIndex(tree: CategoryNode[]): Map<string, ResolvedCategory> {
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
      });
      if (node.children?.length) walk(node.children, level + 1, fullPath);
    }
  };
  walk(tree, 1, undefined);
  return index;
}

export function findCategoryByPath(
  tree: CategoryNode[],
  fullPath: string
): ResolvedCategory | undefined {
  return buildCategoryIndex(tree).get(fullPath);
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

function getDirSegments(id: string | undefined, contentPrefix = ""): string[] {
  if (!id) return [];
  let normalized = id.replace(/^\/+|\/+$/g, "");
  if (contentPrefix) {
    const prefix = contentPrefix.replace(/^\/+|\/+$/g, "") + "/";
    if (normalized.startsWith(prefix)) normalized = normalized.slice(prefix.length);
  }
  return normalized
    .split("/")
    .filter(p => p !== "" && !p.startsWith("_"))
    .slice(0, -1);
}

/** Longest-prefix match from document id directory segments against the category tree. */
export function resolveCategoryFromId(
  tree: CategoryNode[],
  id: string | undefined,
  contentPrefix = "",
  fallback = { path: "others", name: "Others" }
): ResolvedCategory {
  const index = buildCategoryIndex(tree);
  const segments = getDirSegments(id, contentPrefix);
  if (segments.length === 0) {
    return {
      path: fallback.path,
      name: fallback.name,
      level: 1,
      parentPath: undefined,
      children: [],
      node: { path: fallback.path, name: fallback.name },
    };
  }

  let best: ResolvedCategory | undefined;
  let current = "";
  for (const seg of segments) {
    const slug = slugifySegment(seg);
    current = current ? `${current}/${slug}` : slug;
    const hit = index.get(current);
    if (hit) best = hit;
  }
  if (best) return best;

  const first = slugifySegment(segments[0]);
  return (
    index.get(first) ?? {
      path: first || fallback.path,
      name: segments[0] || fallback.name,
      level: 1,
      parentPath: undefined,
      children: [],
      node: { path: first || fallback.path, name: segments[0] || fallback.name },
    }
  );
}

export interface BuildSidebarOptions {
  tree: CategoryNode[];
  docsDir?: string;
  contentPrefix?: string;
  skipTopLevel?: string[];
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
 */
export function buildCategorySidebar(
  options: BuildSidebarOptions
): NonNullable<StarlightUserConfig["sidebar"]> {
  const docsDir = options.docsDir ?? path.resolve("src/content/docs");
  const contentPrefix = (options.contentPrefix ?? "").replace(/^\/+|\/+$/g, "");
  const skip = new Set(options.skipTopLevel ?? []);
  const docs = scanDocsForTree(docsDir, contentPrefix, skip);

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

  const buildNodes = (
    nodes: CategoryNode[],
    parentPath: string | undefined,
    depth: number
  ): SidebarItem[] => {
    const out: SidebarItem[] = [];
    for (const node of nodes) {
      const seg = slugifySegment(node.path);
      const fullPath = parentPath ? `${parentPath}/${seg}` : seg;
      const childGroups = node.children?.length
        ? buildNodes(node.children, fullPath, depth + 1)
        : [];
      const directDocs = (byCategory.get(fullPath) ?? []).map(d => ({ slug: d.slug }));
      const items = [...childGroups, ...directDocs];
      if (items.length === 0) continue;
      out.push({
        label: node.name?.trim() || node.path,
        translations: node.translations,
        collapsed: depth === 0 ? childGroups.length === 0 : true,
        items,
      });
    }
    return out;
  };

  return buildNodes(options.tree, undefined, 0);
}
