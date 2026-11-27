# Options reference

> Complete configuration reference for `starlight-theme-folio`, including runnable minimal and full setups plus copy-pasteable `astro.config.mjs` snippets for each subsystem.

English | [中文](options.md)

## Top-level options

| Option | Type | Default | Purpose and example |
| --- | --- | --- | --- |
| `accents` | `Array<'gray' \| 'green' \| 'cream' \| 'dark'>` | all four | Visible paper-and-ink schemes in ThemeSelect; [example](#appearance-and-reader-settings) |
| `prefs` | `boolean` | `true` | Reader settings panel (width, columns, header, fonts, size, spacing); [example](#appearance-and-reader-settings) |
| `answers` | `boolean` | `false` | Answer folding styles, header 3-state toggle, and appendix tables; [example](#answer-folding-and-print) |
| `print` | `boolean` | `false` | Injects standalone white-paper `/print/[...slug]` route; [example](#answer-folding-and-print) |
| `encrypted` | `boolean` | `false` | Enables client AES-256-GCM unlock runtime for `EncryptedContent`; [example](#full-configuration) |
| `search` | `'page' \| 'native'` | `'page'` | Standalone `/search` page with category tree filters or native search; [example](#search) |
| `categories` | `false \| FolioCategoriesOptions` | `false` | Multi-level category pages, sidebar grouping, and build validation; [example](#categories) |
| `fonts` | `FontsUserConfig` | Heiti + Latin mono | Independent CJK/Latin registry (sliced CDN or local woff2); [example](#fonts) |
| `nav` | `FolioNavItem[]` | `[]` | Top-bar links with per-locale `translations`; [example](#navigation-and-footer) |
| `footer` | `FolioFooterOptions` | see below | 2×2 footer (links, copyright, socials, deferred Umami stats, related posts); [example](#navigation-and-footer) |
| `langPref` | `boolean` | `false` | Redirects only after an explicit user language selection; [example](#language-preference) |
| `markdown` | `FolioMarkdownOptions` | all on | Switches for Markdown remark/rehype extensions; [example](#markdown-extensions) |
| `build` | `FolioBuildOptions` | see below | OG cards, data-store externalizer, and SVGO pass; [example](#build-enhancements) |
| `perf` | `FolioPerfOptions` | see below | Large-document rendering optimizations; [example](#large-document-performance) |
| `seo` | `FolioSeoOptions` | core on | Head SEO, JSON-LD, `/robots.txt`, and `/rss.xml`; [example](#seo) |
| `geo` | `FolioGeoOptions` | opt-in | `/raw/*.md`, Ask AI split menu, `llms.txt`, and MCP corpus; [example](#geo) |

## Minimal configuration

Two files are all it takes to activate the theme: attach `folio()` under `starlight({ plugins })` in `astro.config.mjs`, and extend `docsSchema` with `folioSchema` in `src/content.config.ts`.

`astro.config.mjs`:

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [folio()],
    }),
  ],
});
```

`src/content.config.ts` (`schema` extension; see [Front matter extensions](#front-matter-extensions)):

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { folioSchema } from "starlight-theme-folio/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: folioSchema }),
  }),
};
```

[Back to top-level table](#top-level-options)

## Full configuration

Combine every opt-in subsystem in a production documentation site:

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  markdown: {
    processor: unified({}),
  },
  integrations: [
    starlight({
      title: "My Docs",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
      },
      plugins: [
        folio({
          accents: ["gray", "green", "cream", "dark"],
          prefs: true,
          answers: true,
          print: true,
          encrypted: true,
          search: "page",
          langPref: true,
          nav: [
            { href: "/docs/", label: "Docs", translations: { "zh-CN": "文档" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
          ],
          categories: {
            basePath: "/categories",
            onUncategorized: "error",
            tree: [
              {
                name: "Guides",
                translations: { "zh-CN": "指南" },
                path: "guides",
              },
            ],
          },
          footer: {
            copyright: "Copyright © 2026 My Docs. All rights reserved.",
            links: [
              { href: "/", label: "Home", translations: { "zh-CN": "首页" }, icon: "home" },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
            ],
            socials: [
              { href: "https://github.com/example/docs", label: "GitHub", icon: "github" },
              { href: "mailto:hello@example.com", label: "Email", icon: "mail", external: false },
            ],
            relatedPosts: { limit: 6 },
            rss: true,
            sitemap: true,
            analytics: {
              websiteId: "00000000-0000-0000-0000-000000000000",
              shareUrl: "https://analytics.example.com/share/your-share-slug",
              scripts: ["https://analytics.example.com/script.js"],
            },
          },
          seo: {
            dedupTitle: true,
            ogMeta: true,
            jsonLd: { organizationName: "My Docs" },
            robots: true,
            rss: true,
          },
          geo: {
            rawMarkdown: true,
            llms: { siteName: "My Docs" },
            mcp: { docHref: "/use-mcp" },
          },
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## Appearance and reader settings

- `accents` chooses which paper-and-ink schemes appear in `ThemeSelect` (`system` is always first); color tokens live in [`tokens.en.md`](tokens.en.md).
- `prefs` enables the header reader-settings popover (width, visible columns, header area, CJK/Latin fonts, font size, and paragraph gap), persisted in `localStorage`.

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          accents: ["gray", "cream", "dark"],
          prefs: true,
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## Answer folding and print

- `answers: true` styles `<details data-answer>` blocks, adds the header three-state toggle (collapsed / expanded / hidden), and exposes the four-state default plus end-of-page appendix controls in ReaderPrefs.
- `print: true` injects the standalone `/print/[...slug]` shell. The "Answers in print" settings section renders only when the document actually contains collapsible answers; screen preview follows active theme and fonts while PDF export stays black ink on white paper.
- If a site already owns `/print`, startup fails immediately with a conflict error.

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Course Notes",
      plugins: [
        folio({
          answers: true,
          print: true,
        }),
      ],
    }),
  ],
});
```

Add `printable: true` in front matter on any document that should expose the print trigger (requires `folioSchema`).

[Back to top-level table](#top-level-options)

## Search

- `search: "page"` (default) injects the standalone `/search` page powered by Pagefind 1.6 with per-locale instances, hierarchical multi-select OR category filters, and section-level `sub_results`.
- `search: "native"` falls back to Starlight's built-in search modal.

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          search: "page",
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## Categories

`categories` drives `/categories` index and branch pages, JSON-LD breadcrumbs, and the search filter tree. Resolution strips locale prefixes (such as `zh/`) before longest-prefix path matching so Pagefind index keys stay language-neutral while labels localize cleanly.

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `tree` | `FolioCategoryNode[]` | required | Multi-level tree of `{ path, name, translations?, children? }` |
| `basePath` | `string` | `'/categories'` | Route prefix for injected category pages |
| `contentPrefix` | `string` | `''` | Optional leading doc-ID segment to strip (e.g. `'posts'`) |
| `skipTopLevel` | `string[]` | `[]` | Top-level segments excluded from uncategorized checks |
| `onUncategorized` | `'off' \| 'warn' \| 'error'` | `'warn'` | Build-time behavior when an eligible doc matches no tree node |

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          categories: {
            basePath: "/categories",
            onUncategorized: "error",
            tree: [
              {
                name: "Documentation",
                translations: { "zh-CN": "文档" },
                path: "docs",
                children: [
                  { name: "Guides", translations: { "zh-CN": "指南" }, path: "user" },
                  { name: "Reference", translations: { "zh-CN": "参考" }, path: "reference" },
                ],
              },
              {
                name: "Examples",
                translations: { "zh-CN": "示例" },
                path: "examples",
              },
            ],
          },
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## Fonts

CJK and Latin choices are isolated by strict `unicode-range` descriptors: switching Latin never alters CJK glyphs or CJK punctuation, and switching CJK never changes Latin characters. The default `{ cjk: "hei", latin: "mono" }` is resolved via explicit default fields (never by array index) and makes zero external font requests; built-in CJK WebFonts (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) inject on-demand `cn-font-split` sliced CSS (`font-display: swap`) only when selected, falling back to each family's fallback stack and logging a console warning if loading fails.

| Group | `id` | Default source (panel order) |
| --- | --- | --- |
| Chinese | `hei` | System Hei (`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`), default, zero requests |
| Chinese | `song` | System Song (`Songti SC` / `SimSun` / `Noto Serif CJK SC`), zero requests |
| Chinese | `wen-kai` | LXGW WenKai sliced CDN + Kai fallback |
| Chinese | `zhi-song` | LXGW Neo ZhiSong sliced CDN + Song fallback |
| Chinese | `xi-hei` | LXGW Neo XiHei sliced CDN + Hei fallback |
| Chinese | `maple-cn` | Maple CN sliced CDN + Mono/Hei fallback |
| Western | `mono` | `Folio Maple Mono` (bundled woff2, strict Latin `unicode-range`), default |
| Western | `sans` | `Folio Latin Sans` (strict Latin `unicode-range`) |
| Western | `serif` | `Folio Latin Serif` (strict Latin `unicode-range`) |

Register local `.woff2` files or remote sliced `stylesheet` URLs:

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          fonts: {
            default: { cjk: "hei", latin: "mono" },
            cjk: [
              { id: "hei", label: "Heiti", stack: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif" },
              {
                id: "xi-hei",
                label: "LXGW Neo XiHei",
                family: "LXGW Neo XiHei",
                stylesheet: "https://fontsapi.zeoseven.com/19/main/result.css",
                stack: "'LXGW Neo XiHei', 'PingFang SC', 'Microsoft YaHei', sans-serif",
              },
            ],
          },
        }),
      ],
    }),
  ],
});
```

- Every custom WebFont `family` must supply either valid `.woff2` files or a `stylesheet` URL, or startup fails immediately.
- Code blocks and `<kbd>` stay on `--folio-font-mono` regardless of the Western body choice.

[Back to top-level table](#top-level-options)

## Navigation and footer

- With an empty `nav`, the header displays only the site title and utility controls; non-empty entries render in order with automatic locale prefixing and `translations`.
- `footer` uses a 2×2 desktop grid (links / copyright on the left, socials / analytics stats on the right), stacks cleanly on narrow screens, and hides automatically when printing.
- `footer.analytics` provides native, configuration-driven Umami integration: **both** tracking script injection and `/api/share/:slug` counter fetches are deferred until after `window.load` + browser idle (zero first-paint analytics requests), cached for 60s with a 6s timeout, and fully suppressed when `localStorage["umami.disabled"] === "1"`.

| `footer` key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `copyright` | `string` | — | Explicit copyright notice string (with dynamic year sync) |
| `brand` | `{ label: string; href?: string }` | — | Renders copyright icon + dynamic year + brand when `copyright` is omitted |
| `poweredBy` | `boolean \| { label: string; href?: string }` | `false` | Optionally appends a "Powered by …" attribution link after the copyright notice |
| `links` | `FolioFooterLink[]` | `[]` | Top-left navigation links with optional `icon` and `translations` |
| `socials` | `FolioFooterLink[]` | `[]` | Top-right social links (61 bundled icons including `github`, `x`, `qq`, `bilibili`, `mail`, `copyright`) |
| `relatedPosts` | `boolean \| { limit?: number; pathAliases?: Record<string, string> }` | `{ limit: 6, pathAliases: {} }` | Hybrid-scored 2-column related cards (defaults to 6 items) and optional legacy path aliases for 404 URL prediction |
| `rss` / `sitemap` | `boolean` | `false` | Appends RSS and sitemap links to footer navigation |
| `analytics` | `false \| FolioFooterAnalyticsOptions` | `false` | Deferred Umami scripts and views/online counters (`shareUrl`, `websiteId`, `scripts`, `showViews`, `showOnline`, `cacheTtlMs`) |

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          footer: {
            copyright: "Copyright © 2026 My Docs. All rights reserved.",
            links: [
              { href: "/", label: "Home", translations: { "zh-CN": "首页" }, icon: "home" },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
            ],
            socials: [
              { href: "https://github.com/example/docs", label: "GitHub", icon: "github" },
              { href: "mailto:hello@example.com", label: "Email", icon: "mail", external: false },
            ],
            relatedPosts: { limit: 6 },
            rss: true,
            sitemap: true,
            analytics: {
              websiteId: "00000000-0000-0000-0000-000000000000",
              shareUrl: "https://analytics.example.com/share/your-share-slug",
              scripts: ["https://analytics.example.com/script.js"],
              showViews: true,
              showOnline: true,
              cacheTtlMs: 60_000,
            },
          },
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## Language preference

With `langPref: true`, redirection occurs only when the visitor previously chose a language via the switcher (`localStorage["folio-lang"]`) and lands on a mismatched locale prefix. First visits never redirect by IP or `Accept-Language`.

[Back to top-level table](#top-level-options)

## Markdown extensions

| Key | Default | Purpose |
| --- | --- | --- |
| `includes` | `true` | `<!-- @include: file{10-25} -->` and `#region` snippet inclusion |
| `marker` | `true` | `==highlight=={.variant}` across 8 highlighter hues plus semantic aliases (`info`, `tip`, `note` → purple, `caution`/`warn`, `danger`; bare defaults to `orange`) |
| `abbreviations` | `true` | `*[SSR]: Server-Side Rendering` rendered as touch/keyboard/hover accessible `<abbr>` |
| `imageZoom` | `true` | Click-and-keyboard image lightbox (automatically skips tiny inline icons) |
| `figureMath` | `true` | Inline math inside `<figcaption>` and `<svg><text>` |
| `mermaid` | `true` | Mermaid fence transform and interactive pan/zoom renderer |
| `tableLayout` | `true` | Smart table wrapper (`.folio-table-wrap`), fit/fixed/dense layout sizing, and `<wbr>` break hints paired with ReaderPrefs 3-state table display |

Two structural transforms are always active: automatic CSS Grid grouping for 2+ adjacent `layout="half"` cards (`rehypeCardGrid`) and `<!-- folio-code-tabs -->` multi-tab fenced code blocks in plain Markdown (`remarkCodeTabs`).

[Back to top-level table](#top-level-options)

## Build enhancements

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `og` | `false \| FolioOgOptions` | `false` | Parallel OG card rendering after build (`scale` defaults to `0.75`) |
| `dataStore` | `'auto' \| 'externalize' \| 'off'` | `'auto'` | Oversized data-store externalization strategy |
| `optimizeSvg` | `boolean` | `false` | Runs SVGO over inline content SVGs after build |

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          build: {
            og: { outDir: "dist/og", scale: 0.75, concurrency: 4, fonts: [] },
            dataStore: "auto",
            optimizeSvg: false,
          },
        }),
      ],
    }),
  ],
});
```

`og` requires optional peer dependencies `satori`, `sharp`, and `@resvg/resvg-js`; `optimizeSvg` requires `svgo`. Missing packages emit a clear warning and skip cleanly without breaking the build.

[Back to top-level table](#top-level-options)

## Large-document performance

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `prosePatch` | `'off' \| 'warn' \| 'apply'` | `'warn'` | Replaces three expensive Starlight prose selectors; only `'apply'` rewrites CSS |
| `contentVisibility` | `boolean` | `true` | Enables `content-visibility` on off-screen blocks (screen only) |
| `headingLinks` | `boolean` | `false` | Heading anchor SVGs |
| `katexOutput` | `'mathml' \| 'html' \| 'htmlAndMathml'` | `'mathml'` | Formula output layer: defaults to native MathML with bundled Latin Modern Math WOFF2 (zero KaTeX CSS overhead) |
| `imageAttrs` | `boolean` | `true` | Injects `decoding` and `loading` attributes |

[Back to top-level table](#top-level-options)

## SEO

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `dedupTitle` | `boolean` | `true` | Strips redundant `\| SiteTitle` suffixes when page title matches site title |
| `homeTitle` | `string` | — | Optional custom `<title>` for the homepage |
| `ogMeta` | `boolean` | `true` | Emits `og:image:type`, `alt`, `secure_url`, and `twitter:image:alt` |
| `defaultOgImage` | `string` | — | Site fallback OG image when no `ogImage` or generated card exists |
| `jsonLd` | `boolean \| FolioJsonLdOptions` | `true` | Emits `Organization + WebSite + Blog` on home and `BlogPosting + BreadcrumbList` on docs |
| `chinaSocialMeta` | `boolean` | `true` | Emits `itemprop`, `qq:*`, `weibo:*`, and `bdapp:*` sharing tags |
| `robots` | `boolean \| { extraRules?: string[] }` | `true` | Injects `/robots.txt` (skipped automatically if the site defines one) |
| `rss` | `boolean \| FolioRssOptions` | `true` | Injects zero-dependency `/rss.xml` and RSS autodiscovery (skipped if defined) |
| `noindexUnlisted` | `boolean` | `true` | Emits `noindex, nofollow` on `unlisted: true` pages |
| `keywords` | `string \| string[]` | — | Optional `<meta name="keywords">` |
| `verification` | `{ google?, baidu?, bing?, yandex? }` | `{}` | Search engine site verification tags |

[Back to top-level table](#top-level-options)

## GEO

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `rawMarkdown` | `boolean` | `false` | Opt-in `/raw/[...id].md`, `rel="alternate" type="text/markdown"`, and PageTitle Copy Markdown / Ask AI split button |
| `llms` | `boolean \| FolioLlmsOptions` | `false` | Build-time generation of `dist/llms.txt`, `dist/llms-full.txt`, and `dist/llms/{category}.txt` |
| `mcp` | `boolean \| FolioMcpOptions` | `false` | Opt-in Agent tab MCP link (`docHref` default `/use-mcp`) and `catalog.js` / `bodies.js` emission when `outDir` is set (see [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md)) |
| `author` | `{ name?, email?, url?, github? }` | `{}` | Author contact metadata for restricted notices and `llms.txt` |
| `restrictedPolicy` | `string` | — | Custom policy notice for `copyable: false && printable: false` pages |
| `restrictedPolicySummary` | `string[]` | — | Top-level policy bullet list for `llms.txt` exports |

[Back to top-level table](#top-level-options)

## Front matter extensions

Attach `docsSchema({ extend: folioSchema })` to enable these optional fields (setup snippet in [Minimal configuration](#minimal-configuration)):

| Field | Type | Default | Purpose |
| --- | --- | --- | --- |
| `tocCompact` | `[number, number]` | — | `[level, every N]` collapses consecutive same-level TOC entries (`0` = deepest) |
| `printable` | `boolean` | — | `true` emits `/print/...` and shows the print trigger; explicit `false` appends the protected-content guard to Ask AI and MCP prompts (omitted stays an ordinary doc) |
| `copyable` | `boolean` | `true` | Allows copying prose and exporting raw Markdown (`false` enables selection/copy guard and appends the protected-content guard to Ask AI and MCP prompts) |
| `aiReadHref` | `string` | — | Overrides the URL passed to Ask AI prompts |
| `cover` | `image \| string` | — | Full-width Notion-style cover banner above the title |
| `contentPassword` | `string` | — | Enables build-time content encryption with `encrypted: true` |
| `foldQuestionHeadings` | `boolean` | `false` | Enables folding sections under matching question headings |
| `tags` | `string[]` | `[]` | Page tags, also used for related recommendations |
| `pubDatetime` | `Date` | — | Publication date for sidebar and category sorting |
| `modDatetime` | `Date \| null` | — | Last modified timestamp |
| `unlisted` | `boolean` | `false` | Hides the page from sidebar, categories, RSS, and related posts, and emits `noindex` |

[Back to top-level table](#top-level-options)
