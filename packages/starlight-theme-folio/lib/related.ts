/**
 * Unified, browser-safe related-content recommendation engine for Starlight Folio.
 *
 * Serves both normal document pages (`kind: "doc"`) and 404 pages (`kind: "notFound"`)
 * with deterministic relevance scoring, strict locale & visibility filtering,
 * and O(N) build-time caching.
 *
 * Intentionally avoids Node built-ins (`node:fs`, `node:path`) so the exact same
 * `rankRelatedDocs()` function runs both during SSR and in the browser on static
 * `/404.html` pages where `window.location.pathname` is only known at runtime.
 */

import type { FolioSiteRuntime } from "../options.js";
import {
  normalizeBaseUrl,
  resolveLocaleFromDocId,
  resolveLocaleFromPath,
  stripBasePath,
} from "./locale.js";

export const DEFAULT_RELATED_LIMIT = 6;

export interface RelatedCandidateInput {
  id: string;
  data: {
    title?: string;
    description?: string;
    tags?: string[];
    draft?: boolean;
    unlisted?: boolean;
    contentPassword?: string;
    template?: string;
    pubDatetime?: Date | string;
    modDatetime?: Date | string | null;
    lastUpdated?: Date | boolean;
  };
}

export interface IndexedRelatedDoc {
  id: string;
  strippedId: string;
  localeCode: string;
  href: string;
  title: string;
  description?: string;
  tags: string[];
  /** Deepest matched category path (e.g. `"docs/user"`), or `""` when uncategorized. */
  categoryPath: string;
  /** Ordered ancestor paths (`["docs", "docs/user"]`). */
  categoryAncestors: string[];
  /** Locale-stripped directory segments (excluding filename). */
  dirSegments: string[];
  timestamp: number;
}

export type RelatedContext =
  | {
      kind: "doc";
      id: string;
      tags?: string[];
      localeCode?: string;
      categoryPath?: string;
      categoryAncestors?: string[];
    }
  | {
      kind: "notFound";
      pathname: string;
      localeCode?: string;
    };

export interface RelatedRecommendation {
  id: string;
  href: string;
  title: string;
  description?: string;
  categoryPath: string;
}

export interface IndexRelatedOptions {
  site: FolioSiteRuntime;
  baseUrl?: string;
  /** Optional resolver returning ordered category ancestor paths for a document id. */
  resolveCategoryAncestors?: (docId: string) => string[];
}

export interface RankRelatedOptions {
  site: FolioSiteRuntime;
  baseUrl?: string;
  limit?: number;
}

function parseTimestamp(data: RelatedCandidateInput["data"]): number {
  const raw =
    data.modDatetime ??
    (data.lastUpdated instanceof Date ? data.lastUpdated : undefined) ??
    data.pubDatetime;
  if (!raw) return 0;
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? 0 : raw.getTime();
  const parsed = Date.parse(String(raw));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function docHrefFromId(id: string, baseUrl: string): string {
  const clean = id.replace(/^\/+|\/+$/g, "").replace(/\.(mdx?|markdown)$/i, "");
  if (!clean || clean === "index") return `${baseUrl}/`;
  if (clean.endsWith("/index")) return `${baseUrl}/${clean.slice(0, -"/index".length)}/`;
  return `${baseUrl}/${clean}/`;
}

const indexCache = new WeakMap<
  readonly RelatedCandidateInput[],
  Map<string, IndexedRelatedDoc[]>
>();

/**
 * Filters and indexes eligible documents once per collection reference.
 * Strictly excludes drafts, unlisted entries, splash pages, password-protected
 * pages, untitled entries, and root homepages.
 */
export function indexRelatedDocs(
  entries: readonly RelatedCandidateInput[],
  options: IndexRelatedOptions
): IndexedRelatedDoc[] {
  const base = normalizeBaseUrl(options.baseUrl);
  const cacheKey = `${base}|${options.resolveCategoryAncestors ? "cat" : "nocat"}`;
  let byKey = indexCache.get(entries);
  if (byKey?.has(cacheKey)) {
    return byKey.get(cacheKey)!;
  }

  const out: IndexedRelatedDoc[] = [];
  for (const entry of entries) {
    const data = entry.data;
    if (!data?.title) continue;
    if (data.draft === true || data.unlisted === true) continue;
    if (data.template === "splash") continue;
    if (typeof data.contentPassword === "string" && data.contentPassword.trim() !== "") continue;

    const { locale, strippedId } = resolveLocaleFromDocId(entry.id, options.site);
    const cleanStripped = strippedId.replace(/\/index$/, "");
    if (!cleanStripped || cleanStripped === "index") continue;

    const ancestors = options.resolveCategoryAncestors
      ? options.resolveCategoryAncestors(entry.id)
      : [];
    const segs = cleanStripped.split("/").filter(Boolean);
    const dirSegments = segs.length > 1 ? segs.slice(0, -1) : [];

    out.push({
      id: entry.id,
      strippedId: cleanStripped,
      localeCode: locale.code,
      href: docHrefFromId(entry.id, base),
      title: data.title,
      description: data.description?.trim() || undefined,
      tags: (data.tags ?? []).map(t => t.trim().toLowerCase()).filter(Boolean),
      categoryPath: ancestors[ancestors.length - 1] ?? "",
      categoryAncestors: ancestors,
      dirSegments,
      timestamp: parseTimestamp(data),
    });
  }

  if (!byKey) {
    byKey = new Map();
    indexCache.set(entries, byKey);
  }
  byKey.set(cacheKey, out);
  return out;
}

function sharedPrefixLength(a: readonly string[], b: readonly string[]): number {
  const len = Math.min(a.length, b.length);
  let count = 0;
  for (let i = 0; i < len; i += 1) {
    if (a[i] === b[i]) count += 1;
    else break;
  }
  return count;
}

function extractPathTokens(segments: readonly string[]): string[] {
  const tokens = new Set<string>();
  for (const seg of segments) {
    const lower = seg.toLowerCase();
    if (lower.length >= 2) tokens.add(lower);
    for (const part of lower.split(/[-_.\s]+/)) {
      if (part.length >= 2) tokens.add(part);
    }
  }
  return [...tokens];
}

function toRecommendation(doc: IndexedRelatedDoc): RelatedRecommendation {
  return {
    id: doc.id,
    href: doc.href,
    title: doc.title,
    description: doc.description,
    categoryPath: doc.categoryPath,
  };
}

/**
 * Ranks related documents for either a normal document page (`kind: "doc"`) or
 * a 404 page (`kind: "notFound"`).
 *
 * - Always returns strictly same-locale recommendations.
 * - Never returns more than `limit` items (default `6`) and never emits empty slots.
 */
export function rankRelatedDocs(
  pool: readonly IndexedRelatedDoc[],
  context: RelatedContext,
  options: RankRelatedOptions
): RelatedRecommendation[] {
  const limit = Math.max(1, options.limit ?? DEFAULT_RELATED_LIMIT);

  if (context.kind === "doc") {
    const currentResolved = resolveLocaleFromDocId(context.id, options.site);
    const targetLocaleCode = context.localeCode ?? currentResolved.locale.code;
    const currentClean = currentResolved.strippedId.replace(/\/index$/, "");
    const currentParts = currentClean.split("/").filter(Boolean);
    const currentDirs = currentParts.length > 1 ? currentParts.slice(0, -1) : [];

    const existing = pool.find(d => d.id === context.id);
    const currentTags = new Set(
      (context.tags ?? existing?.tags ?? []).map(t => t.trim().toLowerCase()).filter(Boolean)
    );
    const currentCatPath = context.categoryPath ?? existing?.categoryPath ?? "";
    const currentAncestors = context.categoryAncestors ?? existing?.categoryAncestors ?? [];

    const scored: Array<{ doc: IndexedRelatedDoc; score: number }> = [];
    for (const doc of pool) {
      if (doc.id === context.id || doc.localeCode !== targetLocaleCode) continue;

      let tagOverlap = 0;
      for (const tag of doc.tags) {
        if (currentTags.has(tag)) tagOverlap += 1;
      }

      const sharedDirs = sharedPrefixLength(currentDirs, doc.dirSegments);
      const sharedAncestors = sharedPrefixLength(currentAncestors, doc.categoryAncestors);
      const exactCat = Boolean(currentCatPath && doc.categoryPath === currentCatPath);

      const score = tagOverlap * 6 + (exactCat ? 5 : 0) + sharedAncestors * 3 + sharedDirs * 2;
      if (score > 0) {
        scored.push({ doc, score });
      }
    }

    scored.sort(
      (a, b) =>
        b.score - a.score || b.doc.timestamp - a.doc.timestamp || a.doc.id.localeCompare(b.doc.id)
    );

    return scored.slice(0, limit).map(item => toRecommendation(item.doc));
  }

  // `kind === "notFound"`
  const localeCtx = resolveLocaleFromPath(context.pathname, options.site, options.baseUrl);
  const targetLocaleCode = context.localeCode ?? localeCtx.code;
  const sameLocale = pool.filter(doc => doc.localeCode === targetLocaleCode);
  if (sameLocale.length === 0) return [];

  // Strip base URL and locale prefix from the missing pathname to get directory/category clues.
  let cleanPath = stripBasePath(context.pathname, options.baseUrl).replace(/^\/+|\/+$/g, "");
  if (localeCtx.prefix) {
    if (cleanPath === localeCtx.prefix) cleanPath = "";
    else if (cleanPath.startsWith(`${localeCtx.prefix}/`)) {
      cleanPath = cleanPath.slice(localeCtx.prefix.length + 1);
    }
  }
  const pathSegments = cleanPath
    .split("/")
    .filter(s => s && s !== "404" && s !== "404.html" && s !== "index.html");
  const pathTokens = extractPathTokens(pathSegments);

  const scored: Array<{ doc: IndexedRelatedDoc; score: number }> = [];
  for (const doc of sameLocale) {
    const docSegments = doc.strippedId.split("/").filter(Boolean);
    const sharedPath = sharedPrefixLength(pathSegments, docSegments);

    // Match missing path segments directly against the doc's category ancestor chain.
    let bestCatDepth = 0;
    if (pathSegments.length > 0 && doc.categoryAncestors.length > 0) {
      let acc = "";
      for (let i = 0; i < pathSegments.length; i += 1) {
        const seg = pathSegments[i].toLowerCase();
        acc = acc ? `${acc}/${seg}` : seg;
        if (doc.categoryAncestors.includes(acc)) {
          bestCatDepth = i + 1;
        }
      }
    }

    let tokenHits = 0;
    if (pathTokens.length > 0) {
      const haystack = `${doc.strippedId.toLowerCase()} ${doc.title.toLowerCase()} ${doc.tags.join(" ")}`;
      for (const tok of pathTokens) {
        if (haystack.includes(tok)) tokenHits += 1;
      }
    }

    const score = bestCatDepth * 6 + sharedPath * 4 + tokenHits * 2;
    scored.push({ doc, score });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score || b.doc.timestamp - a.doc.timestamp || a.doc.id.localeCompare(b.doc.id)
  );

  // If the missing path matched concrete clues, take top matches first; when the
  // path gave zero clues (e.g. `/zh/xyz`), diversify across top-level categories.
  const matched = scored.filter(s => s.score > 0);
  if (matched.length >= limit) {
    return matched.slice(0, limit).map(s => toRecommendation(s.doc));
  }

  const chosen: IndexedRelatedDoc[] = matched.map(s => s.doc);
  const chosenIds = new Set(chosen.map(d => d.id));
  const remaining = scored.filter(s => !chosenIds.has(s.doc.id)).map(s => s.doc);

  // Round-robin pick across top-level categories so fallback 404 recommendations feel balanced.
  const buckets = new Map<string, IndexedRelatedDoc[]>();
  for (const doc of remaining) {
    const key = doc.categoryAncestors[0] || doc.dirSegments[0] || "_root";
    const arr = buckets.get(key) ?? [];
    arr.push(doc);
    buckets.set(key, arr);
  }

  const bucketList = [...buckets.values()];
  let cursor = 0;
  while (chosen.length < limit && bucketList.length > 0) {
    const idx = cursor % bucketList.length;
    const next = bucketList[idx].shift();
    if (next) chosen.push(next);
    if (bucketList[idx].length === 0) {
      bucketList.splice(idx, 1);
    } else {
      cursor += 1;
    }
  }

  return chosen.map(toRecommendation);
}
