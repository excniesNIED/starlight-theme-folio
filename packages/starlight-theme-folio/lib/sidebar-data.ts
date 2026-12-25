/**
 * Pure sidebar pruning, compact JSON packing and mirror-current realignment for
 * optional externalized sidebar loading (`options.perf.sidebarLazy`).
 *
 * This module MUST stay free of runtime imports (especially `node:*`, `astro:*`
 * and virtual config modules) so browser clients and plain Node scripts can both
 * import the pure functions directly.
 *
 * Compact JSON schema (`buildSidebarJsonPayload`):
 * - Root: array of `CompactSidebarNode`.
 * - Link node (`"h" in node`):
 *   - `l`: raw label text (render with `textContent`)
 *   - `h`: resolved href (already formatted with Starlight `base` / locale)
 *   - `e?: 1`: external link (`data-folio-external` attr or `http(s)://` href)
 *   - `t?: string`: `target` attribute
 *   - `r?: string`: `rel` attribute
 *   - `cls?: string`: extra class attribute
 *   - `b?: CompactBadge`: `[text]` / `[text, variant]` / `[text, variant, className]`
 *   - `m?: 1`: mirror link (`data-folio-mirror="1"`), never gets `aria-current`
 * - Group node (`"g" in node`):
 *   - `g`: raw group label text
 *   - `c?: 1`: group is collapsed by default
 *   - `b?: CompactBadge`: group badge
 *   - `i`: child `CompactSidebarNode` array
 */

export interface FolioSidebarBadge {
  text: string;
  variant?: string;
  class?: string;
}

export interface FolioSidebarEntry {
  type: "link" | "group";
  label: string;
  href?: string;
  isCurrent?: boolean;
  collapsed?: boolean;
  badge?: FolioSidebarBadge;
  attrs?: Record<string, unknown>;
  entries?: FolioSidebarEntry[];
  /** Present on SSR view-model entries produced by `pruneSidebarForSSR`. */
  lazy?: boolean;
  /** Dot-separated child index path in the full sidebar tree (e.g. `"0.2.1"`). */
  sbPath?: string;
  /** Whether the unpruned group contained direct child groups. */
  hasChildGroups?: boolean;
  /** Static category page URL used as the no-JS / error fallback link. */
  categoryHref?: string;
  /** Fallback internal target when no `categoryHref` exists. */
  fallbackHref?: string;
}

export type CompactBadge =
  | [text: string]
  | [text: string, variant: string]
  | [text: string, variant: string, className: string];

export interface CompactSidebarLink {
  l: string;
  h: string;
  e?: 1;
  t?: string;
  r?: string;
  cls?: string;
  b?: CompactBadge;
  m?: 1;
}

export interface CompactSidebarGroup {
  g: string;
  c?: 1;
  b?: CompactBadge;
  i: CompactSidebarNode[];
}

export type CompactSidebarNode = CompactSidebarLink | CompactSidebarGroup;

export interface PruneSidebarHelpers {
  /**
   * Optional category lookup keyed by group label + parent category path.
   * Return the category fallback `href` and the matched `categoryPath` so nested
   * group labels can resolve against child categories.
   */
  resolveCategoryHref?: (
    group: { label: string },
    parentCategoryPath: string
  ) => { href?: string; categoryPath?: string } | undefined;
}

function normalizeBase(baseUrl?: string): string {
  if (!baseUrl || baseUrl === "/") return "";
  const trimmed = baseUrl.replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/** Computes the base-prefixed `/sidebar-data.json` endpoint URL. */
export function getSidebarJsonUrl(baseUrl?: string): string {
  return `${normalizeBase(baseUrl)}/sidebar-data.json`;
}

function isExternalLinkEntry(entry: FolioSidebarEntry): boolean {
  const attr = entry.attrs?.["data-folio-external"];
  const hasExternalAttr = attr === true || attr === "1" || attr === "true";
  return hasExternalAttr || /^https?:\/\//i.test((entry.href ?? "").trim());
}

/** Normalizes an href for identity comparison (strips surrounding slashes). */
function comparableHref(href: string): string {
  return href.trim().replace(/^\/+|\/+$/g, "");
}

/** Group contains an `isCurrent` link (pure recursion — never caches on nodes). */
export function sidebarGroupHasCurrentEntry(group: FolioSidebarEntry): boolean {
  for (const entry of group.entries ?? []) {
    if (entry.type === "link") {
      if (entry.isCurrent) return true;
    } else if (sidebarGroupHasCurrentEntry(entry)) {
      return true;
    }
  }
  return false;
}

function firstInternalLinkHref(entries: readonly FolioSidebarEntry[]): string | undefined {
  for (const entry of entries) {
    if (entry.type === "link") {
      if (entry.href && !isExternalLinkEntry(entry)) return entry.href;
    } else {
      const nested = firstInternalLinkHref(entry.entries ?? []);
      if (nested) return nested;
    }
  }
  return undefined;
}

function packBadge(badge?: FolioSidebarBadge): CompactBadge | undefined {
  if (!badge || !badge.text) return undefined;
  const text = badge.text;
  const variant = badge.variant ?? "";
  if (badge.class) return [text, variant, badge.class];
  if (badge.variant) return [text, badge.variant];
  return [text];
}

function packLink(entry: FolioSidebarEntry): CompactSidebarLink {
  const attrs = entry.attrs;
  const link: CompactSidebarLink = { l: entry.label, h: entry.href ?? "" };
  if (isExternalLinkEntry(entry)) link.e = 1;
  if (attrs?.["data-folio-mirror"] === "1" || attrs?.["data-folio-mirror"] === true) link.m = 1;
  const target = attrs?.target;
  if (typeof target === "string" && target) link.t = target;
  const rel = attrs?.rel;
  if (typeof rel === "string" && rel) link.r = rel;
  const cls = attrs?.class;
  if (typeof cls === "string" && cls) link.cls = cls;
  const badge = packBadge(entry.badge);
  if (badge) link.b = badge;
  return link;
}

function packGroup(entry: FolioSidebarEntry): CompactSidebarGroup {
  const group: CompactSidebarGroup = {
    g: entry.label,
    i: (entry.entries ?? []).map(item => (item.type === "link" ? packLink(item) : packGroup(item))),
  };
  if (entry.collapsed) group.c = 1;
  const badge = packBadge(entry.badge);
  if (badge) group.b = badge;
  return group;
}

/**
 * Converts a full resolved Starlight sidebar tree into the compact JSON payload
 * written to `/sidebar-data.json`. Never mutates the input tree.
 */
export function buildSidebarJsonPayload(
  fullSidebarTree: readonly FolioSidebarEntry[]
): CompactSidebarNode[] {
  return fullSidebarTree.map(entry => (entry.type === "link" ? packLink(entry) : packGroup(entry)));
}

/**
 * Prunes the SSR sidebar tree without mutating the input:
 * - Link entries and groups on the current page's `isCurrent` ancestor chain keep
 *   their rendered entries (recursing so non-active collapsed children prune).
 * - Default non-collapsed groups stay expanded with entries so SSR `<details open>`
 *   never renders an empty lazy stub.
 * - Remaining collapsed non-current groups become lazy placeholders with empty
 *   `entries`, `lazy: true`, dot-index `sbPath`, and fallback `categoryHref` /
 *   `fallbackHref` links for no-JS and fetch-failure navigation.
 */
export function pruneSidebarForSSR(
  entries: readonly FolioSidebarEntry[],
  helpers: PruneSidebarHelpers = {}
): FolioSidebarEntry[] {
  return pruneLevel(entries, "", "", helpers);
}

function pruneLevel(
  entries: readonly FolioSidebarEntry[],
  sbPrefix: string,
  parentCategoryPath: string,
  helpers: PruneSidebarHelpers
): FolioSidebarEntry[] {
  const out: FolioSidebarEntry[] = [];
  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const sbPath = sbPrefix ? `${sbPrefix}.${idx}` : String(idx);
    if (entry.type === "link") {
      out.push({ ...entry });
      continue;
    }

    const children = entry.entries ?? [];
    const containsActive = sidebarGroupHasCurrentEntry(entry);
    const hasChildGroups = children.some(child => child.type === "group");

    let nextCategoryPath = parentCategoryPath;
    let categoryHref: string | undefined;
    if (helpers.resolveCategoryHref) {
      const resolved = helpers.resolveCategoryHref({ label: entry.label }, parentCategoryPath);
      if (resolved) {
        if (resolved.categoryPath !== undefined) nextCategoryPath = resolved.categoryPath;
        if (resolved.href) categoryHref = resolved.href;
      }
    }

    if (containsActive || (!entry.collapsed && children.length > 0)) {
      const kept: FolioSidebarEntry = {
        ...entry,
        entries: pruneLevel(children, sbPath, nextCategoryPath, helpers),
        sbPath,
        hasChildGroups,
      };
      if (categoryHref) kept.categoryHref = categoryHref;
      out.push(kept);
      continue;
    }

    if (children.length === 0) {
      out.push({ ...entry, entries: [], sbPath, hasChildGroups });
      continue;
    }

    const lazyEntry: FolioSidebarEntry = {
      ...entry,
      collapsed: true,
      entries: [],
      lazy: true,
      sbPath,
      hasChildGroups,
      fallbackHref: categoryHref ?? firstInternalLinkHref(children),
    };
    if (categoryHref) lazyEntry.categoryHref = categoryHref;
    out.push(lazyEntry);
  }
  return out;
}

export interface ResolvedCompactGroup {
  group: CompactSidebarGroup;
  /** Dot-index path where the group was found (may differ from requested `sbPath` after sibling label fallback). */
  resolvedPath: string;
}

function isCompactGroup(node: CompactSidebarNode | undefined): node is CompactSidebarGroup {
  return Boolean(node && typeof node === "object" && "g" in node);
}

/**
 * Resolves a compact group by dot-index `sbPath` and verifies its label against
 * `expectedLabel`. On label/index mismatch (stale prerendered page vs newer JSON),
 * falls back to matching a group with `expectedLabel` among the target's siblings
 * and returns its actual `resolvedPath`. Returns `null` if no safe match exists.
 */
export function resolveCompactGroupForPath(
  tree: CompactSidebarNode[],
  pathStr: string,
  expectedLabel: string
): ResolvedCompactGroup | null {
  if (!pathStr) return null;
  const segments = pathStr.split(".");
  const indices: number[] = [];
  for (const segment of segments) {
    if (!/^\d+$/.test(segment)) return null;
    indices.push(Number.parseInt(segment, 10));
  }

  let list = tree;
  let target: CompactSidebarNode | undefined;
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    if (idx < 0 || idx >= list.length) return null;
    const current: CompactSidebarNode = list[idx];
    if (i === indices.length - 1) {
      target = current;
    } else {
      if (!isCompactGroup(current)) return null;
      list = current.i;
    }
  }

  const wantedLabel = expectedLabel.trim();
  if (isCompactGroup(target) && (!wantedLabel || target.g.trim() === wantedLabel)) {
    return { group: target, resolvedPath: pathStr };
  }

  if (wantedLabel) {
    for (let i = 0; i < list.length; i++) {
      const sibling = list[i];
      if (isCompactGroup(sibling) && sibling.g.trim() === wantedLabel) {
        const parentPath = indices.slice(0, -1).join(".");
        const resolvedPath = parentPath ? `${parentPath}.${i}` : String(i);
        return { group: sibling, resolvedPath };
      }
    }
  }
  return null;
}

/**
 * Moves `isCurrent` from mirror / external duplicate link entries back to the
 * canonical document link entry when one exists in the tree. Pure and immutable.
 */
export function fixMirrorCurrent(entries: readonly FolioSidebarEntry[]): FolioSidebarEntry[] {
  const allLinks: FolioSidebarEntry[] = [];
  const collect = (list: readonly FolioSidebarEntry[]) => {
    for (const entry of list) {
      if (entry.type === "link") allLinks.push(entry);
      else collect(entry.entries ?? []);
    }
  };
  collect(entries);

  const canonicalHrefKeys = new Set<string>();
  for (const link of allLinks) {
    const mirrorAttr = link.attrs?.["data-folio-mirror"];
    const explicitMirror = mirrorAttr === "1" || mirrorAttr === true;
    if (!isExternalLinkEntry(link) && !explicitMirror && link.href) {
      canonicalHrefKeys.add(comparableHref(link.href));
    }
  }

  const isMirrorLink = (link: FolioSidebarEntry): boolean => {
    const mirrorAttr = link.attrs?.["data-folio-mirror"];
    if (mirrorAttr === "1" || mirrorAttr === true) return true;
    if (isExternalLinkEntry(link) && link.href) {
      return canonicalHrefKeys.has(comparableHref(link.href));
    }
    return false;
  };

  const currentLink = allLinks.find(link => Boolean(link.isCurrent) && link.href);
  if (!currentLink || !currentLink.href) return entries.slice();
  const currentKey = comparableHref(currentLink.href);

  let hasCanonical = false;
  for (const link of allLinks) {
    if (link.href && comparableHref(link.href) === currentKey && !isMirrorLink(link)) {
      hasCanonical = true;
      break;
    }
  }
  if (!hasCanonical) return entries.slice();

  const realignTree = (list: readonly FolioSidebarEntry[]): FolioSidebarEntry[] => {
    let anyChanged = false;
    const mapped = list.map(entry => {
      if (entry.type === "link") {
        if (!entry.href || comparableHref(entry.href) !== currentKey) return entry;
        const want = !isMirrorLink(entry);
        if (Boolean(entry.isCurrent) === want) return entry;
        anyChanged = true;
        return { ...entry, isCurrent: want };
      }
      const children = entry.entries ?? [];
      const nextChildren = realignTree(children);
      if (nextChildren === children) return entry;
      anyChanged = true;
      return { ...entry, entries: nextChildren };
    });
    return anyChanged ? mapped : Array.from(list);
  };

  return realignTree(entries);
}
