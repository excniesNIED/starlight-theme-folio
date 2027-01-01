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
| `watermark` | `false \| FolioWatermarkOptions` | `false` | Unified configurable watermark (title, description, colors, fonts, opacity, angle, tiling, and per-target toggles) shared across print, MindMap preview, and all exports; [example](#watermark-and-mindmap) |
| `encrypted` | `boolean` | `false` | Enables client AES-256-GCM unlock runtime for `EncryptedContent`; [example](#full-configuration) |
| `search` | `'page' \| 'native'` | `'page'` | Standalone `/search` page with category tree filters or native search; [example](#search) |
| `categories` | `false \| FolioCategoriesOptions` | `false` | Multi-level category pages, sidebar grouping, and build validation; [example](#categories) |
| `archives` | `boolean \| FolioArchivesOptions` | `false` | Opt-in chronological `/archives` route grouped by year and month; [example](#categories) |
| `tags` | `boolean \| FolioTagsOptions` | `false` | Opt-in `/tags` index cloud and `/tags/[tag]` detail pages; [example](#categories) |
| `mindmap` | `boolean \| FolioMindmapOptions` | `false` | Opt-in standalone `/mindmap` pure-SVG MindMap workbench built on `FullscreenShell`; [example](#watermark-and-mindmap) |
| `fonts` | `FontsUserConfig` | Heiti + Latin mono | Independent CJK/Latin registry (sliced CDN or local woff2); [example](#fonts) |
| `nav` | `FolioNavItem[]` | `[]` | Top-bar links with per-locale `translations`; [example](#navigation-and-footer) |
| `links` | `FolioLinkEntry[]` | `[]` | External and shortcut link entries attached to the category tree (no placeholder Markdown files); [example](#external-and-shortcut-links) |
| `footer` | `FolioFooterOptions` | see below | 2×2 footer (links, copyright, socials, deferred Umami stats, related posts); [example](#navigation-and-footer) |
| `langPref` | `boolean` | `false` | Redirects only after an explicit user language selection; [example](#language-preference) |
| `markdown` | `FolioMarkdownOptions` | all on | Switches for Markdown remark/rehype extensions; [example](#markdown-extensions) |
| `build` | `FolioBuildOptions` | see below | OG cards, data-store externalizer, and SVGO pass; [example](#build-enhancements) |
| `perf` | `FolioPerfOptions` | see below | Large-document rendering optimizations; [example](#large-document-performance) |
| `seo` | `FolioSeoOptions` | core on | Head SEO, JSON-LD, `/robots.txt`, and `/rss.xml`; [example](#seo) |
| `geo` | `FolioGeoOptions` | opt-in | `/raw/*.md`, Ask AI split menu, `llms.txt`, MCP corpus, and optional SSR `/mcp`; [example](#geo) |
| `adsense` | `false \| FolioAdsenseOptions` | `false` | Google AdSense account meta tag and deferred script injection; [example](#adsense) |
| `compat` | `FolioCompatOptions` | see [Legacy browser compatibility](#legacy-browser-compatibility) | `color-mix()` and viewport unit CSS fallbacks, legacy layer flattening, MathML fallback, and browser upgrade notice; [example](#legacy-browser-compatibility) |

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
          watermark: {
            title: "My Docs",
            description: "https://docs.example.com",
          },
          encrypted: true,
          search: "page",
          archives: true,
          tags: true,
          mindmap: true,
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

- `accents` chooses which paper-and-ink schemes appear in `ThemeSelect` (`system` is always first); the menu also exposes 12 zero-JS Shiki code themes (defaulting to the palette-aligned `folio` theme plus 11 curated Shiki presets) synchronized with ReaderPrefs, and every popover site-wide uses smooth position/size transitions. Color tokens live in [`tokens.en.md`](tokens.en.md).
- `prefs` enables the header reader-settings popover (width, visible columns, header area, 3-state table display, CJK/Latin fonts, code highlight theme, font size, and paragraph gap), persisted in `localStorage`.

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

## Watermark and MindMap

- `watermark` drives `/print/` preview & PDF, live MindMap viewports, exported SVG, PNG / transparent PNG / JPG / PDF, and offline interactive HTML (including its in-viewer Export SVG) from one unified rendering kernel. Supports `title`, `description`, `layout` (`'auto' | 'center' | 'tile'`), `angle` (default `-28`), `color` / `darkColor`, `opacity` / `darkOpacity`, `titleFont` / `descriptionFont`, `titleSize` / `descriptionSize`, `gapX` / `gapY`, and per-surface `targets`; individual pages can opt out via `watermark: false` in front matter.
- `mindmap: true` (or `{ basePath: '/mindmap' }`) injects the standalone fullscreen MindMap workbench built on `FullscreenShell`, sharing the 14-layout engine and export suite with ```` ```mindmap ```` fences and `<MindMap />`.

```js
folio({
  mindmap: true,
  watermark: {
    title: "Starlight Folio",
    description: "https://folio.hxcn.dev",
    layout: "auto",
    angle: -28,
    opacity: 0.07,
    darkOpacity: 0.08,
  },
});
```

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
| `tree` | `FolioCategoryNode[]` | required | Multi-level tree of `{ path, name, translations?, children?, redirectTo? }` |
| `basePath` | `string` | `'/categories'` | Route prefix for injected category pages |
| `contentPrefix` | `string` | `''` | Optional leading doc-ID segment to strip (e.g. `'posts'`) |
| `skipTopLevel` | `string[]` | `[]` | Top-level segments excluded from uncategorized checks |
| `groups` | `FolioCategoryGroup[]` | `[]` | Optional multi-board grouping for the category index; when omitted (default `[]`), top-level masonry stays unchanged |
| `onUncategorized` | `'off' \| 'warn' \| 'error'` | `'warn'` | Build-time behavior when an eligible doc matches no tree node (unchanged) |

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

### Redirects and groups

- **Category redirects (`FolioCategoryNode.redirectTo?: string`)**: when a tree node sets another category path (chains supported, resolved to the final target path with cycle guards at build time), that node no longer renders a standalone category page:
  - `getStaticPaths` skips `redirectTo` nodes and emits no page in `dist`;
  - `index.ts` calls `collectCategoryRedirects(tree, basePath)` to collect `fromPath` → `toPath` pairs and injects them into Astro `redirects`, **automatically adding non-root locale prefixes** for every non-root locale (e.g. `/zh/<basePath>/<from>` → `/zh/<basePath>/<to>`);
  - the sidebar (`buildCategorySidebar` and `Sidebar.astro`) and `CategorySubTree.astro` render `redirectTo` nodes as direct links to the target category URL rather than collapsible `<details>` subtrees.
- **Group configuration (`FolioCategoriesOptions.groups?: FolioCategoryGroup[]`)**: when `groups` is non-empty, `/categories` renders multi-board groups. Each group object has:
  - `id: string`: group identifier;
  - `title: string`: group heading;
  - `translations?: Record<string, string>`: localized group titles;
  - `categories: string[]`: full category paths (matching `categories.tree` paths) listed as tiles in this group;
  - `upcoming?: string[]`: optional upcoming / planned placeholder names shown at the end of the group.
- **Ungrouped fallback**: when `groups` is non-empty, any non-empty top-level category not claimed by any group automatically lands in an extra fallback group titled via the `folio.categories.ungrouped` label ("More categories" in English, "更多分类" in Chinese), so non-empty top-level categories never vanish. When `groups` is omitted (default `[]`), the page keeps the existing top-level masonry layout unchanged. `onUncategorized` build checks behave exactly as before.

[Back to top-level table](#top-level-options)

## External and shortcut links

`links` (`FolioLinkEntry[]`, default `[]`) attaches external URLs or site-internal shortcut paths to existing categories without creating placeholder Markdown articles. Entries are validated and resolved by `resolveLinkEntries(user.links ?? [], categories.tree)` inside `resolveFolioOptions` into `ResolvedFolioLinkEntry[]` (exposed as `options.links` in the virtual config); invalid configs throw immediately at startup / build time with the offending entry `id`.

| `FolioLinkEntry` field | Type | Default | Purpose |
| --- | --- | --- | --- |
| `id` | `string` | required | Unique identifier; empty or duplicate IDs throw |
| `title` | `string` | required | Display title; empty string throws |
| `href` | `string` | required | `http://` or `https://` URL or root-relative path starting with `/`; other formats throw |
| `category` | `string` | required | Full path in `categories.tree` (e.g. `'docs/guides'`), validated with `findCategoryByPath` at resolve time; fails when `categories` is disabled |
| `aliases` | `string[]` | `[]` | Site-internal redirect source paths (must start with `/` and cannot be the root `/`) redirecting to `href`; duplicate aliases throw |
| `target` | `'_blank' \| '_self'` | `'_blank'` for external, `'_self'` for internal | Link target; `http(s)` external hrefs are forced to `'_blank'` (even if `'_self'` is passed explicitly) |
| `description` | `string` | — | Optional description (used on category link cards) |
| `translations` | `Record<string, string>` | — | Title localization map (e.g. `{ "zh-CN": "指南" }`) |
| `pubDatetime` | `string` | — | ISO date string validated at resolve time; invalid dates throw |
| `tags` | `string[]` | `[]` | Tags; contribute to tag aggregation when `feed` placement is enabled |
| `badge` | `string` | — | Badge text (rendered in the sidebar as a `variant: 'note'` Starlight badge) |
| `placement` | `FolioLinkPlacement` | all `true` | Placement toggles `{ sidebar?: boolean; category?: boolean; feed?: boolean }`, each defaulting to `true` |
| `draft` | `boolean` | `false` | When `true`, skips the entry completely before validation so it never appears in any output |

The resolved `ResolvedFolioLinkEntry` keeps the valid fields and adds normalized ones: `aliases: string[]`, `isExternal: boolean` (checked via `/^https?:\/\//i`), `target: '_blank' | '_self'` (forced `'_blank'` for external), `rel?: string` (`'noopener noreferrer'` when resolved `target === '_blank'`, else `undefined`), `pubDatetime?: string` (normalized ISO date string so the type is preserved across virtual-module JSON serialization), `tags: string[]`, and `placement: Required<FolioLinkPlacement>`; `draft` itself is not on the resolved object. Pure helpers `resolveLinkTarget(href, target)` and `isExternalHref(href)` are also exported from the package root.

### Placement behavior and redirects

- **`placement.sidebar`**: sidebar links are built with `buildCategorySidebar(options, links, extras)`. Its second argument `links` takes `readonly ResolvedFolioLinkEntry[]` (pass the resolved `options.links` array from config, or the result of calling `resolveLinkEntries` yourself), and the third argument `extras` accepts `{ basePath, redirectBadgeLabel }`. Link items are appended at the end of the category group matching `category` exactly (`getSidebarLinks`), with `attrs`:
  - external: `data-folio-external="true"` plus `data-folio-link-id`, `target="_blank"`, and `rel="noopener noreferrer"`, rendered with an external-link arrow icon;
  - internal shortcut: `data-folio-mirror="1"` plus `data-folio-link-id`, with no external arrow and never stealing `aria-current` from the active page (`fixMirrorCurrent`).
- **`placement.category`**: merges link entries into matching category pages and counts. `getCategoryLinks(links, categoryPath)` returns links attached to that exact path; `getSubtreeCategoryLinks` returns links on that path and its descendants. `routes/categories-branch.astro` merges link cards and link counts into category branches, and category index tiles include subtree link counts.
- **`placement.feed`**: `getFeedLinks(links)` selects all link entries for feeds, merging them into `/archives` (`ArchiveTagDoc` stubs placed on the timeline by `pubDatetime`) and `/tags` + `/tags/[tag]` (link `tags` participate in tag bucket aggregation).
- **Alias redirects and locale limits**: `getLinkAliasRedirects(links)` flattens every non-skipped entry's `aliases` into `{ [alias]: href }`, and `index.ts` merges this map as `linkRedirects` into Astro `redirects` (host `config.redirects` keys win on collisions). **Note**: `aliases` do **not** automatically generate non-root locale-prefixed redirects—for example `/old-guide` adds only `/old-guide`, not `/zh/old-guide`. Add locale-prefixed aliases explicitly in host `config.redirects` when needed (unlike category `redirectTo`, which does auto-prefix non-root locales).

```js
// Snippet inside folio({ ... }) in astro.config.mjs
folio({
  categories: {
    tree: [
      { name: "Documentation", path: "docs", children: [{ name: "Guides", path: "guides" }] },
      { name: "External Reference", path: "external", redirectTo: "docs/guides" },
    ],
  },
  links: [
    {
      id: "astro-docs",
      title: "Astro Documentation",
      href: "https://docs.astro.build",
      category: "docs/guides",
      aliases: ["/astro"],
      tags: ["astro"],
      badge: "External",
      placement: { sidebar: true, category: true, feed: true },
    },
    {
      id: "github-repo",
      title: "Source Repository",
      href: "https://github.com/example/docs",
      category: "docs/guides",
      target: "_blank",
      placement: { sidebar: true, category: false, feed: false },
    },
  ],
});
```

[Back to top-level table](#top-level-options)

## Fonts

CJK and Latin choices are isolated by strict `unicode-range` descriptors: switching Latin never alters CJK glyphs or CJK punctuation, and switching CJK never changes Latin characters (`FontChoice` fields: `{ id, label, translations?, stack, family?, woff2?, stylesheet?, fallbackStack?, weight?, unicodeRange? }`; `FontsUserConfig` shape: `{ default?: { cjk?: string; latin?: string }; cjk?: FontChoice[]; latin?: FontChoice[] }`). Built-in defaults now include **12 CJK fonts** and **8 Latin fonts**; the selected default is still `{ cjk: "hei", latin: "mono" }` (resolved via explicit `default` fields, never by array index) with zero external font requests on first load. Built-in CJK WebFonts (`smiley`, `wen-kai`, `sarasa`, `siyuanhei`, `siyuansong`, `zhi-song`, `xi-hei`, `maple-cn`) inject on-demand `cn-font-split` sliced stylesheets (`font-display: swap`) only when selected, falling back to each `fallbackStack` on failure. Remote Latin fonts (`inter`, `geist`, `jetbrains`, `firamono`, `sourceserif`) load sliced `stylesheet` URLs or single `.woff2` files on demand.

| Group | `id` | Default source (panel order) |
| --- | --- | --- |
| Chinese | `hei` | System Hei (`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`), default, zero requests |
| Chinese | `song` | System Song (`Songti SC` / `SimSun` / `Noto Serif CJK SC`), zero requests |
| Chinese | `kai` | System Kai (`Kaiti SC` / `KaiTi` / `STKaiti`), zero requests |
| Chinese | `fangsong` | System FangSong (`FangSong` / `STFangsong` / `FangSong_GB2312`), zero requests |
| Chinese | `smiley` | Smiley Sans sliced CDN + system Hei fallback |
| Chinese | `wen-kai` | LXGW WenKai sliced CDN + Kai fallback |
| Chinese | `sarasa` | Sarasa Gothic SC sliced CDN + system Hei fallback |
| Chinese | `siyuanhei` | Noto Sans CJK (variable weight `250 900`) sliced CDN + Hei fallback |
| Chinese | `siyuansong` | Noto Serif CJK sliced CDN + Song fallback |
| Chinese | `zhi-song` | LXGW Neo ZhiSong sliced CDN + Song fallback |
| Chinese | `xi-hei` | LXGW Neo XiHei sliced CDN + Hei fallback |
| Chinese | `maple-cn` | Maple CN (`Maple Mono NF CN`) sliced CDN + mono/Hei fallback |
| Western | `mono` | `Folio Maple Mono` (bundled woff2, strict Latin `unicode-range`), default |
| Western | `sans` | `Folio Latin Sans` (strict Latin `unicode-range`) |
| Western | `serif` | `Folio Latin Serif` (strict Latin `unicode-range`) |
| Western | `inter` | Inter (sliced `stylesheet`, variable weight `100 900`) + `Folio Latin Sans` fallback |
| Western | `geist` | Geist (on-demand `.woff2`, variable weight `100 900`) + `Folio Latin Sans` fallback |
| Western | `jetbrains` | JetBrains Mono (on-demand `.woff2`, weight `100 800`) + `Folio Maple Mono` fallback |
| Western | `firamono` | Fira Mono (on-demand `.woff2`, weight `400`) + `Folio Maple Mono` fallback |
| Western | `sourceserif` | Source Serif (on-demand `.woff2`, variable weight `200 900`) + `Folio Latin Serif` fallback |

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
- `footer.analytics` provides native, configuration-driven Umami integration: `scheduleFolioAnalytics` shares idle script injection across `Footer.astro` and `FullscreenShell.astro` (honoring `localStorage["umami.disabled"] === "1"`), interactive workbenches can report query-bearing virtual pageviews via `trackFolioPageview` (with automatic deduplication and load-time queue flushing), and `/api/share/:slug` counters perform a **single-shot fetch on page entry** (`cacheTtlMs` defaults to `0` with zero background polling for performance). The footer displays `Views` and `Online` (past-hour visitors) by default.

| `footer` key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `copyright` | `string` | — | Explicit copyright notice string (with dynamic year sync) |
| `brand` | `{ label: string; href?: string }` | — | Renders copyright icon + dynamic year + brand when `copyright` is omitted |
| `poweredBy` | `boolean \| { label: string; href?: string }` | `false` | Optionally appends a "Powered by …" attribution link after the copyright notice |
| `links` | `FolioFooterLink[]` | `[]` | Top-left navigation links with optional `icon` and `translations` |
| `socials` | `FolioFooterLink[]` | `[]` | Top-right social links (90 bundled icons including `github`, `x`, `qq`, `bilibili`, `mail`, `copyright`) |
| `relatedPosts` | `boolean \| { limit?: number; pathAliases?: Record<string, string> }` | `{ limit: 6, pathAliases: {} }` | Hybrid-scored 2-column related cards (defaults to 6 items) and optional legacy path aliases for 404 URL prediction |
| `rss` / `sitemap` | `boolean` | `false` | Appends RSS and sitemap links to footer navigation |
| `analytics` | `false \| FolioFooterAnalyticsOptions` | `false` | Umami script injection and single-shot on-entry views/past-hour counters (`shareUrl`, `websiteId`, `scripts`, `showViews`, `showOnline`, `cacheTtlMs`) |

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
              cacheTtlMs: 0,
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
| `mindmap` | `true` | Pure-HAST ```` ```mindmap ```` fence transform (works in `.md` and `.mdx`, loads JSON on demand with zero `public/` pollution) |
| `tableLayout` | `true` | Smart table wrapper (`.folio-table-wrap`), fit/fixed/dense layout sizing, and `<wbr>` break hints paired with ReaderPrefs 3-state table display |
| `richTable` | `true` | Pure-HAST ```` ```table ```` block-level multi-column DSL supporting code blocks, math, lists, and cell spans |
| `prompt` | `true` | Compiles ```` ```prompt ```` fences into CopyPrompt markup (pure HAST `<figure class="folio-copy-prompt folio-code not-content">` with a copy button, visually matching `CopyPrompt`; implemented by `remarkPrompt` and mounted via `createFolioMarkdownPlugins`) |

Two structural transforms are always active: automatic CSS Grid grouping for 2+ adjacent `layout="half"` cards (`rehypeCardGrid`) and `<!-- folio-code-tabs -->` multi-tab fenced code blocks in plain Markdown (`remarkCodeTabs`). `remarkPrompt` is also exported from `markdown/index.ts`; set `markdown: { prompt: false }` to disable ```` ```prompt ```` compilation. Mounting these Markdown plugins requires the host to use `unified()` from `@astrojs/markdown-remark` (see the mount condition in `index.ts`).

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
| `prefetchStrategy` | `"tap" \| "hover" \| "viewport"` | `undefined` | Optional Astro `prefetch.defaultStrategy` override; default `undefined` leaves host `prefetch` config completely untouched. When set, `index.ts` writes `prefetch.defaultStrategy` via `updateConfig`. Orthogonal to Folio shared-element `transition:name`, which remains enabled |
| `sidebarLazy` | `boolean` | `false` | Externalizes the full sidebar tree to `/sidebar-data.json` and lazy-hydrates collapsed groups on the client; auto-adds `styles/sidebar-lazy.css` to `customCss` when enabled |

### Sidebar lazy hydration (`perf.sidebarLazy`)

With `perf.sidebarLazy: true`, sidebar SSR and client behavior are as follows (for build and caching costs see [`build-perf.en.md`](../subsystems/build-perf.en.md)):

- **Prerendered JSON endpoint**: injects `/sidebar-data.json` (`routes/sidebar-data.json.ts`, `export const prerender = true`) serving the compact full sidebar built by Starlight's `getSidebar`. Responses carry `ETag` (SHA-256 hex digest of the payload) and `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`, returning `304` on matching `If-None-Match`. Injection is skipped automatically if the host defines a `sidebar-data.json` page (or `.ts` / `.js` / `.mjs` endpoint) in `src/pages/` or a `public/sidebar-data.json` file. Plugin-generated `robots.txt` also automatically appends `Disallow: <base>/sidebar-data.json`.
- **SSR pruning and no-JS fallback**: `Sidebar.astro` uses `pruneSidebarForSSR` to render the current page's ancestor chain and default-open groups in full, pruning other collapsed non-current groups into lightweight placeholders with fallback links (`fallbackHref` / `categoryHref`)—navigation still works with JavaScript disabled.
- **Client hydration and guards**: expanding a `<details>` lazy-loads the JSON, with a **6-second `AbortController` timeout**, idle prefetch (`requestIdleCallback`), pointer-hover and keyboard-focus warmup, and inflight Promise deduplication per version key. Hydration verifies group labels, tries sibling-label fallback matching on index drift, and keeps SSR fallback links in place if labels still mismatch. It works with `<SidebarPersister>` scroll and open-state persistence and auto-hydrates groups restored as open. Mirror shortcut links (`data-folio-mirror`) never steal `aria-current="page"` thanks to `fixMirrorCurrent`.
- **Locale caveat**: `/sidebar-data.json` is a single root/default-locale payload rather than one JSON per non-root locale. On non-root locale pages, client label mismatches safely fall back to the existing SSR links (navigation works; that group simply skips lazy replacement).

[Back to top-level table](#top-level-options)

## SEO

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `dedupTitle` | `boolean` | `true` | Strips redundant `\| SiteTitle` suffixes when page title matches site title |
| `homeTitle` | `string` | — | Optional custom `<title>` for the homepage |
| `titleTemplate` | `string` | `undefined` | Doc `<title>` template string (trimmed; used only when non-empty) supporting `{title}`, `{category}`, `{rootCategory}`, and `{site}` placeholders |
| `aggregateDescriptions` | `boolean` | `true` | Emits richer SEO `<title>` and `description` tags on category, tag, and archive routes while keeping visible `<h1>` clean |
| `ogMeta` | `boolean` | `true` | Emits `og:image:type`, `alt`, `secure_url`, and `twitter:image:alt` |
| `defaultOgImage` | `string` | — | Site fallback OG image when no `ogImage` or generated card exists |
| `jsonLd` | `boolean \| FolioJsonLdOptions` | `true` | Emits `Organization + WebSite + Blog` on home and `BlogPosting + BreadcrumbList` on docs |
| `chinaSocialMeta` | `boolean` | `true` | Emits `itemprop`, `qq:*`, `weibo:*`, and `bdapp:*` sharing tags |
| `robots` | `boolean \| { extraRules?: string[] }` | `true` | Injects `/robots.txt` (skipped automatically if the site defines one) |
| `rss` | `boolean \| FolioRssOptions` | `true` | Injects zero-dependency `/rss.xml` and RSS autodiscovery (skipped if defined) |
| `noindexUnlisted` | `boolean` | `true` | Emits `noindex, nofollow` on `unlisted: true` pages |
| `keywords` | `string \| string[]` | — | Optional `<meta name="keywords">` |
| `verification` | `{ google?, baidu?, bing?, yandex? }` | `{}` | Search engine site verification tags |

- **`titleTemplate` behavior**: in `Head.astro`, substitutes `{title}` (page title), `{category}` (nearest category name), `{rootCategory}` (top-level category name), and `{site}` (site title in the current locale). When the template uses `{category}` and the page has no category chain (or `categories` is disabled or the route is not a doc page), it falls back to the default title. Non-empty results cleanly remove the original `<title>` via the `dedupTitle` filter path and emit a single replacement `<title>`, **without affecting `og:title` or the visible `<h1>`**.
- **`aggregateDescriptions` behavior**: enabled by default, builders in `lib/seo-meta.ts` produce `<title>` and `description` strings enriched with item counts and sample names for category, tag, and archive routes. Visible `<h1>` headings keep their short titles without these SEO strings appended. Full templates and rules are in [`../subsystems/seo-geo.en.md`](../subsystems/seo-geo.en.md).

[Back to top-level table](#top-level-options)

## GEO

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `rawMarkdown` | `boolean` | `false` | Opt-in `/raw/[...id].md`, `rel="alternate" type="text/markdown"`, and PageTitle Copy Markdown / Ask AI split button; auto-enabled to `true` when `geo.mcp.serve` successfully injects the SSR route |
| `llms` | `boolean \| FolioLlmsOptions` | `false` | Build-time generation of `dist/llms.txt`, optional `dist/llms-full.txt`, and `dist/llms/{category}.txt` slices |
| `mcp` | `boolean \| FolioMcpOptions` | `false` | Opt-in Agent tab MCP link (`docHref` default `/use-mcp`), static `catalog.js` / `bodies.js` emission when `outDir` is set, and SSR `/mcp` via `serve: true` (see [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md)) |
| `author` | `{ name?, email?, url?, github? }` | `{}` | Author contact metadata for restricted notices and `llms.txt` |
| `restrictedPolicy` | `string` | — | Custom policy notice for `copyable: false && printable: false` pages |
| `restrictedPolicySummary` | `string[]` | — | Top-level policy bullet list for `llms.txt` exports |

### `geo.llms` sub-options

Alongside `siteName`, `tagline`, `summary`, `whenToUse`, `notFor`, `navLinks`, `recentLimit` (default `15`), `contentPrefix` (default `''`), and `extraSources` (default `[]`), it adds:

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `maxSliceBytes` | `number` | `0` | Byte budget per category `.txt` slice. Default `0` is unlimited and keeps non-recursive top-level slices unchanged. When `> 0`, over-budget slices with children split recursively into disjoint subtree shards (parent direct posts get their own shard; over-budget leaf slices warn), and stale `.txt` shards are cleaned up |
| `full` | `boolean` | `true` | When `false`, omits `llms-full.txt`, deletes any stale `llms-full.txt` from the output directory, and removes it from the `llms.txt` full-export link list |

**MCP URL advertising rule fix**: `llms.txt` now only advertises a `/mcp` connect URL when `geo.mcp.endpoint` is explicitly set OR `geo.mcp.serve` is active on an SSR-capable site and passed to `generateLlmsFiles` via the 6th parameter `mcpServedUrl`; it no longer falsely advertises `/mcp` just because MCP data files are generated.

### `geo.mcp` sub-options

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `endpoint` | `string` | — | Explicit external MCP endpoint URL (takes priority in `llms.txt` connect instructions) |
| `docHref` | `string` | `'/use-mcp'` | Agent menu "Use MCP" guide link path |
| `outDir` | `string` | — | When set, emits `catalog.js` and `bodies` modules to this directory at build time |
| `siteName` / `alias` / `description` | `string` | — | Site name, server alias, and description for MCP corpora and the SSR server |
| `contentPrefix` / `extraSources` | `string` / `FolioGeoContentSource[]` | `''` / `[]` | Doc-ID prefix filter and extra static corpus directories (`contentPrefix` also filters the SSR catalog) |
| `maxBodyChunkBytes` | `number` | `0` | Default `0` writes a single `bodies.js` (`export const bodies = {...}`). When `> 0`, splits into `bodies-N.js` ES modules each exporting `export const bodies = {...}`, plus a static-import aggregator `bodies.js` (`export const bodies = Object.assign({}, ...)`), keeping the `import { bodies }` contract unchanged. Stale `bodies-*.js` files are cleaned before writing in both modes; a single entry exceeding the limit goes into its own chunk with a warning |
| `serve` | `boolean` | `false` | Injects the SSR `/mcp` route (`prerender = false`) when `output: "server"` or `config.adapter` is present; on purely static sites logs `logger.warn` and skips injection |

### `geo.mcp.serve` (SSR MCP endpoint)

`geo.mcp.serve: true` injects `routes/mcp.ts` (`export const prerender = false`) as a Streamable HTTP endpoint. Because `get_post` reads `/raw/{docId}.md` bodies at request time, it automatically enables `geo.rawMarkdown` (with `logger.info`) when the SSR route is injected; the `/mcp` route itself also re-checks `serve` and returns 404 when disabled.

- **Corpus and security**: the catalog comes from `getCollection("docs")` and excludes `draft`, `unlisted`, `splash` (`template: "splash"`), `contentPassword` docs, future-scheduled posts (with a 15-minute margin), and docs outside `contentPrefix`, matching `/raw` IDs. Fetched bodies have YAML front matter stripped and keep `<details data-answer>` collapsed. Restricted docs (`copyable: false` and `printable !== true`) are flagged `restricted` **before** `getBody` runs and return only the policy notice—bodies are never fetched for them. `getBody` first reads the document source in-process via the shared `loadRawMarkdownText` helper (degrading `.mdx` via `degradeMdxDocument` and keeping `<details data-answer>` collapsed) with no HTTP loopback; on a miss it falls back to `/raw` (`routes/raw-md.ts` sets `export const prerender = true`, so static and SSR builds both prerender static `/raw` files), preferring Cloudflare `context.locals.runtime.env.ASSETS.fetch` when available and falling back to same-origin `fetch` prefixed with `import.meta.env.BASE_URL` (retrying `site.origin` on non-2xx when different).
- **Four read-only tools**: `search_posts` (metadata-only scoring on `title` / `description` / `tags`; `query: string` required, space-separated terms must all match; optional `category?: string` to scope a subtree; `limit?: number` integer `1`–`30`, default `10`), `get_post` (`id: string`—`docId`, URL path, or slug), `list_categories` (optional `category?: string`), and `get_llms_index` (no parameters; reads `/llms.txt`). All are read-only and idempotent.
- **Transport and CORS**: Streamable HTTP via `createMcpHandler(..., { legacy: "stateless" })`, with open CORS headers and `OPTIONS` preflight returning `204` (designed for public read-only corpora with no built-in auth—protect `/mcp` at your gateway if deploying privately).
- **Optional peer dependency**: `@modelcontextprotocol/server` (`^2.4.0`, Apache-2.0, declared optional peer) is dynamically imported only on the first `/mcp` request. When missing, the endpoint returns a `503` JSON payload with an install hint without affecting builds or other pages. `zod` (imported via `zod/v4`) is required and already comes with Astro's dependency tree.

Minimal host setup snippet (install the adapter package yourself):

```js
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  output: "server",
  adapter: node({ mode: "standalone" }),
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          categories: {
            tree: [{ name: "Guides", path: "guides" }],
          },
          geo: {
            rawMarkdown: true,
            llms: true,
            mcp: { serve: true },
          },
        }),
      ],
    }),
  ],
});
```

[Back to top-level table](#top-level-options)

## AdSense

`adsense` (`false | FolioAdsenseOptions`, default `false`) enables basic Google AdSense wiring without auto-creating ad slot containers:

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `client` | `string` | required (non-empty) | AdSense publisher ID (e.g. `'ca-pub-1234567890123456'`); an empty string throws at startup |
| `scriptSrc` | `string` | `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<client>` | Custom loader script URL (defaults to the URL above with encoded `client` appended) |

When enabled:

- `Head.astro` emits `<meta name="google-adsense-account" content={client}>`;
- `Footer.astro` calls `scheduleFolioAdSense(adsense)`: the script is injected only after `window.load` during browser idle time (`requestIdleCallback` with a 2-second timeout, falling back to a `1.2s` `setTimeout`);
- the injected `<script>` is `async` with `crossorigin="anonymous"`; DOM script checks plus a `window` singleton flag prevent duplicate mounts across ClientRouter navigations; load failures remove the tag and reset flags **without an automatic retry loop**; paths containing `/print/` are skipped completely.

[Back to top-level table](#top-level-options)

## Legacy browser compatibility

`compat` (`FolioCompatOptions`) groups CSS fallbacks and legacy-engine runtime prompts, with these defaults:

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `colorMixFallback` | `boolean` | `true` | Build-time Vite/PostCSS fallbacks for `color-mix()` and dynamic viewport units |
| `legacyBrowsers` | `boolean` | `false` | Build-target lowering, dual layer-flattened and selector-downgraded CSS artifacts, a no-script readable fallback, and an inline loader for older engines such as Chrome 86 / Safari 14 |
| `mathmlFallback` | `boolean` | value of `legacyBrowsers` | Loads KaTeX HTML rendering on demand on browsers lacking `MathMLElement` |
| `browserNotice` | `boolean` | `false` | Shows an upgrade `<dialog>` with download suggestions for in-app WebViews and outdated browsers |

### `colorMixFallback`

- When `colorMixFallback` or `legacyBrowsers` is on, the theme registers `createFolioCompatCssPlugin` (`build/compat-vite.ts`, `enforce: "pre"`), emitting static color fallbacks and channel companion custom properties (`-r`, `-g`, `-b`, plus `-a`) for `color-mix()` declarations alongside `@supports (color: color-mix(in srgb, red, red))` clone blocks. Channel variables prevent `var()` computed-value invalidation from silently dropping the entire `color-mix()` declaration; modern browsers still render original `color-mix()` values identically via `@supports`.
- It also inserts `vh` / `vw` declarations before `dvh` / `svh` / `lvh` / `dvw` units, skipping insertion when equivalent fallbacks already precede them. Mermaid theme colors use pure JS sRGB `mixColors` instead of `color-mix` probes, and Expressive Code tab and title borders use channel `rgba(var(--sl-color-fg-r), ...)` forms.

### `legacyBrowsers`

- **Build configuration**: additionally sets client build targets to `chrome86`, `edge86`, `firefox90`, `safari14`, `ios14` (`build.target` changed only in the `client` environment via `configEnvironment`) and sets Vite `cssTarget` to the same list to avoid media range syntax such as `(width >= 768px)`.
- **Dual standalone stylesheets**: in `astro:build:done`, `emitFolioLegacyLayersCss` writes `dist/folio-legacy-layers.css` (flattened `@layer` rules in Starlight layer order) and `dist/folio-legacy-86.css` (the former plus unlayered Astro-scoped rules, with `postcss-selector-parser` downgrading simple `:where()`/`:is()` to plain classes or `:-webkit-any()`, splitting `:not(:-webkit-any(:lang(...)))`, and dropping `:has()` and complex negations). Original modern CSS bundles are never stripped of layers or modified.
- **Inline loader script**: `Head.astro` injects `legacyLayerInlineLoaderScript(baseUrl)`. Modern browsers natively define `CSSLayerBlockRule`, so the script returns immediately and makes **0 extra requests**. Only legacy browsers lacking layers polyfill `Object.hasOwn`, `Array.prototype.at`, `String.prototype.at`, `findLast`, and `findLastIndex`, then use `CSS.supports("selector(:where(*))")` to load either `folio-legacy-86.css` or `folio-legacy-layers.css`, prepend the `<link>` before the first stylesheet so unlayered rules win (matching modern cascade), set `data-folio-legacy-ready` once loaded, and flatten `@layer` and downgrade inline `:where(.astro-*)` scoping in `<style>` tags via `MutationObserver` plus `astro:after-swap`; `astro:before-swap` carries the `<link>` and ready marker into the new document. Inside the package, `lib/locale.ts` and `lib/font-loader.ts` also replace `Object.hasOwn` with safe `Object.prototype.hasOwnProperty.call`.
- **No-script readable fallback**: when enabled, `styles/legacy-readable.css` is injected via `customCss`, re-adding direct prose-child typography on Chrome 86–87 and degrading to a single-column document flow that hides JS-dependent chrome and keeps native answer folds before the fallback sheet loads or with scripts disabled.
- **Limits**: this is progressive enhancement—`:has()` and `@container` are not polyfilled, and Pagefind WASM search may be unsupported on very old engines like Chrome 86. KaTeX output remains `"mathml"` and never switches to `"html"`.

### `mathmlFallback`

- When enabled, `MarkdownContent.astro` calls `initFolioMathFallback()` (`lib/kit/mathml-fallback.ts`), which self-gates on three conditions: `perf.katexOutput === "mathml"`, `typeof MathMLElement === "undefined"`, and `<math>` elements with a TeX `<annotation>` actually present on the page.
- Only legacy browsers meeting all three dynamically import `katex` and inject `katex.min.css` once, replacing `<math>` with KaTeX HTML wrapped in a `.folio-math-fallback` container. Modern MathML-capable browsers **download zero KaTeX client JS**. It re-runs automatically on `astro:after-swap`.

### `browserNotice`

- Adds `styles/browser-notice.css` to `customCss` and mounts `<BrowserNotice />` in `PageFrame.astro` when enabled.
- Pure UA engine detection (`lib/browser-detector.ts`) combined with `detectUaRisk` and `initFolioBrowserNotice` in `lib/browser-notice.ts` opens a `<dialog>` prompt for in-app browsers (WeChat, QQ, Weibo, DingTalk, Feishu, etc.) and outdated browsers.
- Download suggestions come from `lib/browser-downloads.ts`, offering China-friendly official browser download links plus Supermium for Windows XP / older Windows and bilingual notes. Includes a copy-page-URL button with clipboard fallback, session-only dismiss, and a persistent "do not remind again" choice stored in `localStorage` under `folio-ua-risk-ignored:<kind>` (`kind` is the risk category).
- For very old browsers lacking `color-mix()` support, CSS under `@supports not (color: color-mix(...))` renders a CSS-only clickable fallback badge. Skips `/print/` paths and iframes, with zero word-atlas coupling.

[Back to top-level table](#top-level-options)

## Front matter extensions

Attach `docsSchema({ extend: folioSchema })` to enable these optional fields (setup snippet in [Minimal configuration](#minimal-configuration)):

| Field | Type | Default | Purpose |
| --- | --- | --- | --- |
| `tocCompact` | `[number, number]` | — | `[level, every N]` collapses consecutive same-level TOC entries (`0` = deepest) |
| `printable` | `boolean` | — | `true` emits `/print/...` and shows the print trigger; explicit `false` appends the protected-content guard to Ask AI and MCP prompts (omitted stays an ordinary doc) |
| `watermark` | `boolean` | — | Set `false` to suppress the global watermark on this page's print view |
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
