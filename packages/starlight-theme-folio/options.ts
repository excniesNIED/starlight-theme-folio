import { resolveFontsConfig, type FontsUserConfig, type ResolvedFontsConfig } from "./lib/fonts.js";
import type { FolioIconName } from "./assets/icons/index.js";

export type FolioAccent = "gray" | "green" | "cream" | "dark";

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

export interface FolioFooterOptions {
  copyright?: string;
  brand?: {
    label: string;
    href?: string;
  };
  links?: FolioFooterLink[];
  socials?: FolioFooterLink[];
  relatedPosts?: boolean;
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
  footer: Required<Omit<FolioFooterOptions, "brand" | "copyright">> & {
    copyright?: string;
    brand?: { label: string; href?: string };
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
}

const VALID_ACCENTS: readonly FolioAccent[] = ["gray", "green", "cream", "dark"];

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
      relatedPosts: user.footer?.relatedPosts ?? true,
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
  };
}
