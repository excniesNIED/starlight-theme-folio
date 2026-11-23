import { resolveFontsConfig, type FontsUserConfig, type ResolvedFontsConfig } from "./lib/fonts.js";
import type { FolioIconName } from "./assets/icons/index.js";

export type FolioAccent = "gray" | "green" | "cream" | "dark";

export interface FolioLocaleMeta {
  code: string;
  label: string;
  lang?: string;
  dir?: "ltr" | "rtl";
}

export interface FolioSiteRuntime {
  title: string;
  titleByLocale: Record<string, string>;
  description: string;
  defaultLocale: string;
  locales: Record<string, FolioLocaleMeta>;
  trailingSlash: "always" | "never" | "ignore";
}

export interface FolioNavItem {
  href: string;
  label: string;
  translations?: Record<string, string>;
}

export interface FolioFooterLink {
  href: string;
  label: string;
  translations?: Record<string, string>;
  icon?: FolioIconName;
  external?: boolean;
}

export interface FolioRelatedPostsOptions {
  /** Maximum number of recommendations shown (default `6`). */
  limit?: number;
}

export interface FolioFooterOptions {
  copyright?: string;
  brand?: {
    label: string;
    href?: string;
  };
  links?: FolioFooterLink[];
  socials?: FolioFooterLink[];
  relatedPosts?: boolean | FolioRelatedPostsOptions;
  rss?: boolean;
  sitemap?: boolean;
}

export interface FolioCategoryNode {
  name?: string;
  translations?: Record<string, string>;
  path: string;
  children?: FolioCategoryNode[];
}

export interface FolioCategoriesOptions {
  tree: FolioCategoryNode[];
  basePath?: string;
  contentPrefix?: string;
  skipTopLevel?: string[];
  /**
   * Build-time check for content pages that do not match any node in `tree`.
   * - `"warn"` (default): logs uncategorized routes during `astro build`.
   * - `"error"`: fails the build if any eligible content page is uncategorized.
   * - `"off"`: disables the check.
   */
  onUncategorized?: "off" | "warn" | "error";
}

export interface FolioMarkdownOptions {
  includes?: boolean;
  marker?: boolean;
  abbreviations?: boolean;
  imageZoom?: boolean;
  figureMath?: boolean;
  mermaid?: boolean;
}

export interface FolioPerfOptions {
  prosePatch?: "off" | "warn" | "apply";
  contentVisibility?: boolean;
  headingLinks?: boolean;
  katexOutput?: "html" | "htmlAndMathml";
  imageAttrs?: boolean;
}

export interface FolioOgFontSpec {
  name: string;
  path: string;
  weight?: 400 | 500 | 600 | 700;
  style?: "normal" | "italic";
}

export interface FolioOgOptions {
  outDir?: string;
  scale?: number;
  concurrency?: number;
  brand?: string;
  tagline?: string;
  siteUrl?: string;
  fonts?: FolioOgFontSpec[];
}

export interface FolioBuildOptions {
  og?: false | FolioOgOptions;
  dataStore?: "auto" | "externalize" | "off";
  optimizeSvg?: boolean;
}

export interface FolioJsonLdOptions {
  organizationName?: string;
  alternateNames?: string[];
  authorName?: string;
  authorUrl?: string;
  contactEmail?: string;
  addressCountry?: string;
  sameAs?: string[];
  logo?: string;
}

export interface FolioRobotsOptions {
  extraRules?: string[];
}

export interface FolioRssOptions {
  title?: string;
  description?: string;
  limit?: number;
  contentPrefix?: string;
}

export interface FolioSeoVerification {
  google?: string;
  baidu?: string;
  bing?: string;
  yandex?: string;
}

export interface FolioSeoOptions {
  dedupTitle?: boolean;
  homeTitle?: string;
  ogMeta?: boolean;
  defaultOgImage?: string;
  jsonLd?: boolean | FolioJsonLdOptions;
  chinaSocialMeta?: boolean;
  robots?: boolean | FolioRobotsOptions;
  rss?: boolean | FolioRssOptions;
  noindexUnlisted?: boolean;
  keywords?: string | string[];
  verification?: FolioSeoVerification;
}

export interface FolioGeoAuthor {
  name?: string;
  email?: string;
  url?: string;
  github?: string;
}

export interface FolioGeoContentSource {
  dir: string;
  prefix?: string;
  locale?: string;
}

export interface FolioLlmsOptions {
  siteName?: string;
  tagline?: string;
  summary?: string;
  whenToUse?: string[];
  notFor?: string;
  navLinks?: { label: string; href: string }[];
  recentLimit?: number;
  contentPrefix?: string;
  extraSources?: FolioGeoContentSource[];
}

export interface FolioMcpOptions {
  endpoint?: string;
  docHref?: string;
  outDir?: string;
  siteName?: string;
  alias?: string;
  description?: string;
  contentPrefix?: string;
  extraSources?: FolioGeoContentSource[];
}

export interface FolioGeoOptions {
  rawMarkdown?: boolean;
  llms?: boolean | FolioLlmsOptions;
  mcp?: boolean | FolioMcpOptions;
  author?: FolioGeoAuthor;
  restrictedPolicy?: string;
  restrictedPolicySummary?: string[];
}

export interface FolioUserOptions {
  accents?: FolioAccent[];
  prefs?: boolean;
  answers?: boolean;
  print?: boolean;
  encrypted?: boolean;
  search?: "page" | "native";
  categories?: false | FolioCategoriesOptions;
  nav?: FolioNavItem[];
  footer?: FolioFooterOptions;
  langPref?: boolean;
  fonts?: FontsUserConfig;
  markdown?: FolioMarkdownOptions;
  perf?: FolioPerfOptions;
  build?: FolioBuildOptions;
  seo?: FolioSeoOptions;
  geo?: FolioGeoOptions;
}

export interface ResolvedFolioSeoOptions {
  dedupTitle: boolean;
  homeTitle?: string;
  ogMeta: boolean;
  defaultOgImage?: string;
  jsonLd: false | FolioJsonLdOptions;
  chinaSocialMeta: boolean;
  robots: false | Required<FolioRobotsOptions>;
  rss:
    | false
    | {
        title?: string;
        description?: string;
        limit: number;
        contentPrefix: string;
      };
  noindexUnlisted: boolean;
  keywords?: string;
  verification: FolioSeoVerification;
}

export interface ResolvedFolioGeoOptions {
  rawMarkdown: boolean;
  llms:
    | false
    | (Omit<FolioLlmsOptions, "recentLimit" | "contentPrefix" | "extraSources"> & {
        recentLimit: number;
        contentPrefix: string;
        extraSources: FolioGeoContentSource[];
      });
  mcp:
    | false
    | (Omit<FolioMcpOptions, "docHref" | "contentPrefix" | "extraSources"> & {
        docHref: string;
        contentPrefix: string;
        extraSources: FolioGeoContentSource[];
      });
  author: FolioGeoAuthor;
  restrictedPolicy?: string;
  restrictedPolicySummary?: string[];
}

export interface ResolvedFolioOptions {
  accents: FolioAccent[];
  prefs: boolean;
  answers: boolean;
  print: boolean;
  encrypted: boolean;
  search: "page" | "native";
  categories: false | Required<FolioCategoriesOptions>;
  nav: FolioNavItem[];
  footer: Required<Omit<FolioFooterOptions, "brand" | "copyright" | "relatedPosts">> & {
    copyright?: string;
    brand?: { label: string; href?: string };
    relatedPosts: false | { limit: number };
  };
  langPref: boolean;
  fonts: ResolvedFontsConfig;
  markdown: Required<FolioMarkdownOptions>;
  perf: Required<FolioPerfOptions>;
  build: {
    og:
      | false
      | (Required<Omit<FolioOgOptions, "tagline" | "siteUrl">> & {
          tagline?: string;
          siteUrl?: string;
        });
    dataStore: "auto" | "externalize" | "off";
    optimizeSvg: boolean;
  };
  seo: ResolvedFolioSeoOptions;
  geo: ResolvedFolioGeoOptions;
  site: FolioSiteRuntime;
}

const VALID_ACCENTS: readonly FolioAccent[] = ["gray", "green", "cream", "dark"];

const DEFAULT_SITE_RUNTIME: FolioSiteRuntime = {
  title: "Starlight Folio",
  titleByLocale: {},
  description: "",
  defaultLocale: "root",
  locales: {},
  trailingSlash: "ignore",
};

export function resolveFolioOptions(user: FolioUserOptions = {}): ResolvedFolioOptions {
  const accents = (
    user.accents?.length
      ? user.accents.filter((a): a is FolioAccent => VALID_ACCENTS.includes(a))
      : [...VALID_ACCENTS]
  ) as FolioAccent[];

  if (accents.length === 0) {
    throw new Error("[starlight-theme-folio] `accents` must contain at least one valid scheme.");
  }

  const fonts = resolveFontsConfig(user.fonts);

  const categories = user.categories
    ? {
        tree: user.categories.tree,
        basePath: (user.categories.basePath ?? "/categories").replace(/\/+$/, ""),
        contentPrefix: (user.categories.contentPrefix ?? "").replace(/^\/+|\/+$/g, ""),
        skipTopLevel: user.categories.skipTopLevel ?? [],
        onUncategorized: user.categories.onUncategorized ?? ("warn" as const),
      }
    : false;

  const og = user.build?.og
    ? {
        outDir: user.build.og.outDir ?? "dist/og",
        scale: user.build.og.scale ?? 0.75,
        concurrency: Math.max(1, Math.min(8, user.build.og.concurrency ?? 4)),
        brand: user.build.og.brand ?? "Starlight Folio",
        tagline: user.build.og.tagline,
        siteUrl: user.build.og.siteUrl,
        fonts: user.build.og.fonts ?? [],
      }
    : false;

  const userSeo = user.seo ?? {};
  const keywords = Array.isArray(userSeo.keywords)
    ? userSeo.keywords.filter(Boolean).join(",") || undefined
    : userSeo.keywords?.trim() || undefined;

  const seo: ResolvedFolioSeoOptions = {
    dedupTitle: userSeo.dedupTitle ?? true,
    homeTitle: userSeo.homeTitle,
    ogMeta: userSeo.ogMeta ?? true,
    defaultOgImage: userSeo.defaultOgImage,
    jsonLd:
      userSeo.jsonLd === false
        ? false
        : typeof userSeo.jsonLd === "object" && userSeo.jsonLd !== null
          ? { ...userSeo.jsonLd }
          : {},
    chinaSocialMeta: userSeo.chinaSocialMeta ?? true,
    robots:
      userSeo.robots === false
        ? false
        : {
            extraRules:
              typeof userSeo.robots === "object" && userSeo.robots !== null
                ? (userSeo.robots.extraRules ?? [])
                : [],
          },
    rss:
      userSeo.rss === false
        ? false
        : {
            title:
              typeof userSeo.rss === "object" && userSeo.rss !== null
                ? userSeo.rss.title
                : undefined,
            description:
              typeof userSeo.rss === "object" && userSeo.rss !== null
                ? userSeo.rss.description
                : undefined,
            limit:
              typeof userSeo.rss === "object" && userSeo.rss !== null
                ? Math.max(1, userSeo.rss.limit ?? 50)
                : 50,
            contentPrefix:
              typeof userSeo.rss === "object" && userSeo.rss !== null
                ? (userSeo.rss.contentPrefix ?? "").replace(/^\/+|\/+$/g, "")
                : "",
          },
    noindexUnlisted: userSeo.noindexUnlisted ?? true,
    keywords,
    verification: userSeo.verification ?? {},
  };

  const userGeo = user.geo ?? {};
  const llms = userGeo.llms
    ? {
        ...(typeof userGeo.llms === "object" ? userGeo.llms : {}),
        recentLimit:
          typeof userGeo.llms === "object" ? Math.max(1, userGeo.llms.recentLimit ?? 15) : 15,
        contentPrefix:
          typeof userGeo.llms === "object"
            ? (userGeo.llms.contentPrefix ?? "").replace(/^\/+|\/+$/g, "")
            : "",
        extraSources: typeof userGeo.llms === "object" ? (userGeo.llms.extraSources ?? []) : [],
      }
    : false;

  const mcp = userGeo.mcp
    ? {
        ...(typeof userGeo.mcp === "object" ? userGeo.mcp : {}),
        docHref:
          typeof userGeo.mcp === "object" && userGeo.mcp.docHref
            ? userGeo.mcp.docHref.startsWith("/")
              ? userGeo.mcp.docHref
              : `/${userGeo.mcp.docHref}`
            : "/use-mcp",
        contentPrefix:
          typeof userGeo.mcp === "object"
            ? (userGeo.mcp.contentPrefix ?? "").replace(/^\/+|\/+$/g, "")
            : "",
        extraSources: typeof userGeo.mcp === "object" ? (userGeo.mcp.extraSources ?? []) : [],
      }
    : false;

  const geo: ResolvedFolioGeoOptions = {
    rawMarkdown: userGeo.rawMarkdown ?? false,
    llms,
    mcp,
    author: userGeo.author ?? {},
    restrictedPolicy: userGeo.restrictedPolicy,
    restrictedPolicySummary: userGeo.restrictedPolicySummary,
  };

  return {
    accents,
    prefs: user.prefs ?? true,
    answers: user.answers ?? false,
    print: user.print ?? false,
    encrypted: user.encrypted ?? false,
    search: user.search ?? "page",
    categories,
    nav: user.nav ?? [],
    footer: {
      copyright: user.footer?.copyright,
      brand: user.footer?.brand,
      links: user.footer?.links ?? [],
      socials: user.footer?.socials ?? [],
      relatedPosts:
        user.footer?.relatedPosts === false
          ? false
          : {
              limit: Math.max(
                1,
                Math.min(
                  24,
                  typeof user.footer?.relatedPosts === "object"
                    ? (user.footer.relatedPosts.limit ?? 6)
                    : 6
                )
              ),
            },
      rss: user.footer?.rss ?? false,
      sitemap: user.footer?.sitemap ?? false,
    },
    langPref: user.langPref ?? false,
    fonts,
    markdown: {
      includes: user.markdown?.includes ?? true,
      marker: user.markdown?.marker ?? true,
      abbreviations: user.markdown?.abbreviations ?? true,
      imageZoom: user.markdown?.imageZoom ?? true,
      figureMath: user.markdown?.figureMath ?? true,
      mermaid: user.markdown?.mermaid ?? true,
    },
    perf: {
      prosePatch: user.perf?.prosePatch ?? "warn",
      contentVisibility: user.perf?.contentVisibility ?? true,
      headingLinks: user.perf?.headingLinks ?? false,
      katexOutput: user.perf?.katexOutput ?? "html",
      imageAttrs: user.perf?.imageAttrs ?? true,
    },
    build: {
      og,
      dataStore: user.build?.dataStore ?? "auto",
      optimizeSvg: user.build?.optimizeSvg ?? false,
    },
    seo,
    geo,
    site: { ...DEFAULT_SITE_RUNTIME },
  };
}
