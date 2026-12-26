/**
 * Pure external / shortcut link entry resolver and selectors.
 *
 * Link entries are declared via `FolioUserOptions.links` and validated against
 * `categories.tree` at plugin setup time. Draft entries are omitted; external
 * `http(s)` links always open in a new tab with `noopener noreferrer`, while
 * site-internal shortcuts default to `_self` unless `target` is set explicitly.
 */

import type {
  FolioCategoryNode,
  FolioLinkEntry,
  FolioLinkPlacement,
  ResolvedFolioLinkEntry,
} from "../options.js";
import { findCategoryByPath } from "./categories.js";

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href.trim());
}

export function normalizeCategoryPath(path: string): string {
  return path
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\/{2,}/g, "/");
}

export function normalizeAliasPath(alias: string): string {
  const trimmed = alias.trim();
  if (!trimmed.startsWith("/")) {
    throw new Error(`[starlight-theme-folio] Link alias "${alias}" must start with "/".`);
  }
  const normalized = `/${trimmed.slice(1).replace(/\/+$/g, "")}`.replace(/\/{2,}/g, "/");
  if (normalized === "/") {
    throw new Error(
      `[starlight-theme-folio] Link alias "${alias}" cannot target the site root "/".`
    );
  }
  return normalized;
}

export function resolveLinkTarget(href: string, target?: "_blank" | "_self"): "_blank" | "_self" {
  if (isExternalHref(href)) return "_blank";
  return target ?? "_self";
}

function resolvePlacement(raw?: FolioLinkPlacement): Required<FolioLinkPlacement> {
  return {
    sidebar: raw?.sidebar ?? true,
    category: raw?.category ?? true,
    feed: raw?.feed ?? true,
  };
}

/**
 * Validates and resolves link entries against the configured category tree.
 * Throws descriptive errors on duplicate IDs/aliases, missing categories, or
 * invalid `pubDatetime` values so configuration mistakes fail fast at build time.
 */
export function resolveLinkEntries(
  items: readonly FolioLinkEntry[] = [],
  tree: readonly FolioCategoryNode[] = []
): ResolvedFolioLinkEntry[] {
  const out: ResolvedFolioLinkEntry[] = [];
  const seenIds = new Set<string>();
  const seenAliases = new Set<string>();
  const categoryTree = tree as FolioCategoryNode[];

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    if (item.draft) continue;

    const id = (item.id ?? "").trim();
    const title = (item.title ?? "").trim();
    const href = (item.href ?? "").trim();
    const category = normalizeCategoryPath(item.category ?? "");

    if (!id) {
      throw new Error("[starlight-theme-folio] `links` entry has an empty `id`.");
    }
    if (seenIds.has(id)) {
      throw new Error(`[starlight-theme-folio] Duplicate link entry id "${id}".`);
    }
    seenIds.add(id);

    if (!title) {
      throw new Error(`[starlight-theme-folio] Link "${id}" has an empty \`title\`.`);
    }
    if (!/^https?:\/\//i.test(href) && !href.startsWith("/")) {
      throw new Error(
        `[starlight-theme-folio] Link "${id}" href "${href}" must be an http(s):// URL or root-relative "/..." path.`
      );
    }
    if (!category || !findCategoryByPath(categoryTree, category)) {
      throw new Error(
        `[starlight-theme-folio] Link "${id}" references unknown category path "${item.category}" (expected a full path in \`categories.tree\`).`
      );
    }

    const aliases: string[] = [];
    for (const rawAlias of item.aliases ?? []) {
      const alias = normalizeAliasPath(rawAlias);
      if (seenAliases.has(alias)) {
        throw new Error(`[starlight-theme-folio] Duplicate link alias "${alias}".`);
      }
      seenAliases.add(alias);
      aliases.push(alias);
    }

    let pubDatetime: string | undefined;
    if (item.pubDatetime !== undefined && item.pubDatetime !== null && item.pubDatetime !== "") {
      const date = new Date(item.pubDatetime);
      if (Number.isNaN(date.getTime())) {
        throw new Error(
          `[starlight-theme-folio] Link "${id}" has invalid \`pubDatetime\`: "${item.pubDatetime}".`
        );
      }
      pubDatetime = date.toISOString();
    }

    const external = isExternalHref(href);
    const target = resolveLinkTarget(href, item.target);

    out.push({
      id,
      title,
      href,
      category,
      aliases,
      isExternal: external,
      target,
      rel: target === "_blank" ? "noopener noreferrer" : undefined,
      description: item.description?.trim() || undefined,
      translations: item.translations ? { ...item.translations } : undefined,
      pubDatetime,
      tags: Array.isArray(item.tags) ? item.tags.filter(Boolean) : [],
      badge: item.badge?.trim() || undefined,
      placement: resolvePlacement(item.placement),
    });
  }

  return out;
}

export function getSidebarLinks(
  links: readonly ResolvedFolioLinkEntry[],
  categoryPath: string
): ResolvedFolioLinkEntry[] {
  const norm = normalizeCategoryPath(categoryPath);
  return links.filter(l => l.placement.sidebar && l.category === norm);
}

export function getCategoryLinks(
  links: readonly ResolvedFolioLinkEntry[],
  categoryPath: string
): ResolvedFolioLinkEntry[] {
  const norm = normalizeCategoryPath(categoryPath);
  return links.filter(l => l.placement.category && l.category === norm);
}

/** Collects `placement.category` link entries whose category is `categoryPath` or lies inside its subtree. */
export function getSubtreeCategoryLinks(
  links: readonly ResolvedFolioLinkEntry[],
  categoryPath: string
): ResolvedFolioLinkEntry[] {
  const norm = normalizeCategoryPath(categoryPath);
  return links.filter(
    l => l.placement.category && (l.category === norm || l.category.startsWith(`${norm}/`))
  );
}

export function getFeedLinks(links: readonly ResolvedFolioLinkEntry[]): ResolvedFolioLinkEntry[] {
  return links.filter(l => l.placement.feed);
}

/**
 * Builds `href` map for Astro `redirects` config from link `aliases`.
 * Aliases pointing to site-internal paths are preserved; `localize` can wrap
 * locale-aware targets if the host site prefixes non-root locales manually.
 */
export function getLinkAliasRedirects(
  links: readonly ResolvedFolioLinkEntry[]
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const link of links) {
    for (const alias of link.aliases) {
      out[alias] = link.href;
    }
  }
  return out;
}
