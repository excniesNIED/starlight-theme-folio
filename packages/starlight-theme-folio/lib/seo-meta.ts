/**
 * Pure aggregate SEO title / description builders for category, tag, and archive pages.
 * Callers pass localized strings from `getFolioLabels(lang)`; templates stay data-driven.
 */

import { isZhLang } from "./locale.js";

export interface SeoTitleTemplateVars {
  title: string;
  category?: string;
  rootCategory?: string;
  site: string;
}

export interface SeoMetaResult {
  title: string;
  description: string;
}

type LabelMap = Readonly<Record<string, string>>;

function pickLabel(labels: LabelMap, key: string, fallback: string): string {
  const value = labels[key];
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

/** Returns `"、"` for Chinese language tags and `", "` otherwise. */
export function localizedNameDelimiter(lang?: string): string {
  return isZhLang(lang) ? "、" : ", ";
}

/**
 * Replaces `{title}`, `{category}`, `{rootCategory}`, and `{site}` tokens.
 * When a category token is present but empty, collapses doubled separators and
 * empty bracket pairs left behind; falls back to `vars.title` if nothing remains.
 */
export function formatSeoTitleTemplate(template: string, vars: SeoTitleTemplateVars): string {
  const values: Record<keyof SeoTitleTemplateVars, string> = {
    title: vars.title ?? "",
    category: vars.category ?? "",
    rootCategory: vars.rootCategory ?? "",
    site: vars.site ?? "",
  };
  const hadCategoryToken = /\{(?:category|rootCategory)\}/.test(template);
  let out = template.replace(/\{(title|category|rootCategory|site)\}/g, (_, key: string) => {
    return values[key as keyof SeoTitleTemplateVars] ?? "";
  });

  if (hadCategoryToken && !values.category && !values.rootCategory) {
    out = out
      .replace(/[（(]\s*[）)]/g, "")
      .replace(/\[\s*\]/g, "")
      .replace(/([|｜/—–-])(?:\s*[|｜/—–-])+/g, "$1")
      .replace(/^\s*[|｜/—–-]\s*/, "")
      .replace(/\s*[|｜/—–-]\s*$/, "");
  }

  out = out.replace(/[ \t]{2,}/g, " ").trim();
  return out || values.title;
}

export interface CategorySeoMetaOptions {
  labels: LabelMap;
  lang?: string;
  categoryName: string;
  parentName?: string;
  count: number;
  subcatNames: string[];
  sampleTitles: string[];
}

/**
 * Builds category SEO meta from `folio.seo.categoryTitle` and
 * `folio.seo.categoryDescription`. `{names}` uses up to 5 subcategory names,
 * falling back to up to 3 sample post titles, joined by a locale-aware delimiter.
 */
export function buildCategorySeoMeta(opts: CategorySeoMetaOptions): SeoMetaResult {
  const names =
    opts.subcatNames.length > 0 ? opts.subcatNames.slice(0, 5) : opts.sampleTitles.slice(0, 3);
  const joined =
    names.length > 0 ? names.join(localizedNameDelimiter(opts.lang)) : opts.categoryName;

  const titleTpl = pickLabel(opts.labels, "folio.seo.categoryTitle", "{name} ({count})");
  const descTpl = pickLabel(
    opts.labels,
    "folio.seo.categoryDescription",
    "Covers {names} and related notes."
  );
  const displayName = opts.categoryName || opts.parentName || "";

  return {
    title: titleTpl.replace(/\{name\}/g, displayName).replace(/\{count\}/g, String(opts.count)),
    description: descTpl.replace(/\{names\}/g, joined).replace(/\{count\}/g, String(opts.count)),
  };
}

export interface TagIndexSeoMetaOptions {
  labels: LabelMap;
  lang?: string;
  count: number;
  tagNames: string[];
}

/** Tag index SEO meta (`folio.tags.title` + `folio.seo.tagIndexDescription` with first 6 tags). */
export function buildTagIndexSeoMeta(opts: TagIndexSeoMetaOptions): SeoMetaResult {
  const names = opts.tagNames.slice(0, 6);
  const joined = names.length > 0 ? names.join(localizedNameDelimiter(opts.lang)) : "";
  const title = pickLabel(opts.labels, "folio.tags.title", "Tags");
  const descTpl = pickLabel(
    opts.labels,
    "folio.seo.tagIndexDescription",
    "{count} tags covering {names}."
  );

  return {
    title,
    description: descTpl
      .replace(/\{count\}/g, String(opts.count))
      .replace(/\{names\}/g, joined || title),
  };
}

export interface TagDetailSeoMetaOptions {
  labels: LabelMap;
  tag: string;
  count: number;
}

/** Tag detail SEO meta using `folio.tags.detailTitle` and `folio.tags.detailDescription`. */
export function buildTagDetailSeoMeta(opts: TagDetailSeoMetaOptions): SeoMetaResult {
  const titleTpl = pickLabel(opts.labels, "folio.tags.detailTitle", "Tag: {tag}");
  const descTpl = pickLabel(
    opts.labels,
    "folio.tags.detailDescription",
    '{count} pages tagged "{tag}".'
  );
  return {
    title: titleTpl.replace(/\{tag\}/g, opts.tag),
    description: descTpl.replace(/\{tag\}/g, opts.tag).replace(/\{count\}/g, String(opts.count)),
  };
}

export interface ArchivesSeoMetaOptions {
  labels: LabelMap;
  count: number;
}

/** Archive SEO meta using `folio.archives.title` and `folio.archives.description`. */
export function buildArchivesSeoMeta(opts: ArchivesSeoMetaOptions): SeoMetaResult {
  const title = pickLabel(opts.labels, "folio.archives.title", "Archives");
  const descTpl = pickLabel(
    opts.labels,
    "folio.archives.description",
    "All {count} pages organized chronologically."
  );
  return {
    title,
    description: descTpl.replace(/\{count\}/g, String(opts.count)),
  };
}
