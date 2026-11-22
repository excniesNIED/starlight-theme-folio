# Options

> Status column: `settled` means the contract is fixed and ships with the package; `planned` means not implemented yet. Actual availability follows the phases in [`../ROADMAP.en.md`](../ROADMAP.en.md).

English | [中文](options.md)

## Top level

| Option | Type | Default | Status | Purpose |
| --- | --- | --- | --- | --- |
| `accents` | `Array<'gray' \| 'green' \| 'cream' \| 'dark'>` | all four | settled | Entries visible in ThemeSelect |
| `prefs` | `boolean` | `true` | settled | Reader settings panel |
| `answers` | `boolean` | `false` | settled | Answer styling and the three-state toggle |
| `print` | `boolean` | `false` | settled | Injects `/print/[...slug]` |
| `encrypted` | `boolean` | `false` | settled | Enables client unlock runtime for `EncryptedContent` |
| `search` | `'page' \| 'native'` | `'page'` | settled | Standalone search page or native Starlight search |
| `categories` | `false \| { tree: CategoryNode[]; basePath?: string; contentPrefix?: string }` | `false` | settled | Multi-level category pages and sidebar grouping |
| `fonts` | `object` | see below | settled | Chinese and Western font switching, woff2 only |
| `nav` | `Array<{ href: string; label: string; translations?: Record<string, string> }>` | `[]` | settled | Header entries; empty falls back to the sidebar |
| `footer` | `object` | see below | settled | Footer copyright, navigation, social links, and related posts toggle |
| `langPref` | `boolean` | `false` | settled | Redirect by explicit user choice |
| `markdown` | `object` | all on | settled | Switches for Markdown extension plugins |
| `build` | `object` | see below | settled | Build enhancements, see below |
| `perf` | `object` | see below | settled | Large-document optimisations |
| `seo` | `object` | core on | settled | Head SEO, JSON-LD, `/robots.txt`, and `/rss.xml` |
| `geo` | `object` | opt-in | settled | `/raw/*.md`, Ask AI split menu, `llms.txt`, and MCP corpus |

## Appearance

- `accents` only controls visible entries; it does not change colour values. `system` is always first.
- Colours come from `--folio-*` design tokens, see [`tokens.en.md`](tokens.en.md).

## Reader settings

With `prefs` on, the panel exposes content width, visible columns, header area, CJK/Latin fonts, font-size steps, and paragraph spacing; preferences persist in localStorage across pages.

## Answer folding

With `answers` on: `<details data-answer>` gains the shared outline and spacing, the header shows a three-state toggle (collapsed / expanded / hidden), and ReaderPrefs adds the four-state default and end-of-page table controls. Content must follow that contract.

## Print

With `print` on, the print route is injected. The screen preview follows the active theme and selected fonts; exported PDFs stay black on white. A site that already owns `/print` fails the build.

## Search

`search: 'page'` injects a standalone `/search` page (Pagefind 1.6, category multi-select, mobile folding). `'native'` falls back to Starlight's built-in search.

## Navigation and footer

- With an empty `nav`, the header shows only the site title, search, theme, and language controls. A non-empty array renders in order, highlights by `href` prefix, and supports per-locale `translations`.
- `footer` configures `copyright`, `brand`, `links`, `socials`, and `relatedPosts` (default `true`); it never embeds analytics scripts.

## Language

With `langPref: true`, a language the user has chosen redirects when the current path disagrees; without a choice nothing moves. Redirecting by IP or `Accept-Language` is forbidden.

## Fonts

The two groups are chosen independently and combine into the body stack; the default is `{ cjk: 'song', latin: 'serif' }`. The controls live in the "Fonts" group of the reader settings panel.

| Group | id | Source |
| --- | --- | --- |
| Chinese | `song` | System Song (`Songti SC` / `SimSun` / `Noto Serif CJK SC`) |
| Chinese | `zhi-song` | LXGW Neo ZhiSong woff2 with a Song fallback |
| Chinese | `hei` | System Hei (`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`) |
| Chinese | `maple-cn` | Maple CN woff2 with a Hei fallback |
| Chinese | `wen-kai` | LXGW WenKai woff2 with a Kai fallback |
| Western | `serif` | System serif (`Georgia` / `Times New Roman`) |
| Western | `sans` | System sans (`-apple-system` / `Segoe UI` / `Roboto`) |
| Western | `mono` | Maple Mono woff2 with `ui-monospace` |

```ts
folio({
  fonts: {
    default: { cjk: "song", latin: "serif" },
    cjk: [
      { id: "song", label: "宋体", stack: "'Songti SC', 'SimSun', serif" },
      { id: "zhi-song", label: "霞鹜新致宋", stack: "'Folio ZhiSong', 'Songti SC', serif", woff2: "assets/fonts/zhi-song.woff2" },
    ],
  },
});
```

- `woff2` must be a `.woff2` path or startup fails; omit it to use `stack` only.
- System stacks cost zero bytes; bundled faces download only when selected; preload the Latin mono face only.
- Code and kbd stay mono and ignore the Western choice.

## Markdown

| Key | Default | Purpose |
| --- | --- | --- |
| `includes` | `true` | `<!-- @include: file{10-25} -->` and `#region` fragment inclusion |
| `marker` | `true` | `==highlight=={.variant}` with five variants |
| `abbreviations` | `true` | `*[SSR]: server-side rendering` becomes an `abbr` |
| `imageZoom` | `true` | Click-to-zoom for content images |
| `figureMath` | `true` | Inline math inside `<figcaption>` and `<svg><text>` |
| `mermaid` | `true` | Mermaid code fence transform and interactive pan/zoom renderer |

Every switch can be disabled independently without affecting the others.

## Build enhancements

```ts
folio({
  build: {
    og: { outDir: "dist/og", scale: 0.75, concurrency: 4, fonts: [] },
    dataStore: "auto",
    optimizeSvg: false,
  },
});
```

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `og` | `false \| object` | `false` | Parallel share-image rendering after build; `scale` defaults to `0.75` |
| `dataStore` | `'auto' \| 'externalize' \| 'off'` | `'auto'` | Strategy for the oversized data-store |
| `optimizeSvg` | `boolean` | `false` | Runs SVGO over inline content SVGs after build |

`og` needs `satori`, `sharp`, and `@resvg/resvg-js`; `optimizeSvg` needs `svgo`. Missing packages produce a readable warning and skip that step without blocking the rest of the build. The prose CSS selector patch is controlled by `perf.prosePatch` below.

## Large documents

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `prosePatch` | `'off' \| 'warn' \| 'apply'` | `'warn'` | Replace three Starlight prose selectors; only `apply` rewrites CSS |
| `contentVisibility` | `boolean` | `true` | `content-visibility` for off-screen blocks, screen only |
| `headingLinks` | `boolean` | `false` | Heading anchor SVGs |
| `katexOutput` | `'html' \| 'htmlAndMathml'` | `'html'` | Formula output layer |
| `imageAttrs` | `boolean` | `true` | Injects `decoding` and `loading` |

- No site data is read and no threshold is hardcoded; every key can be disabled on its own.
- A selector mismatch only warns and skips; it never blocks the build.

## SEO (`seo.*`)

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `dedupTitle` | `boolean` | `true` | Strip redundant `\| SiteTitle` suffixes when page title matches site title |
| `homeTitle` | `string` | — | Optional custom `<title>` for the homepage |
| `ogMeta` | `boolean` | `true` | Emit `og:image:type`, `alt`, `secure_url`, and `twitter:image:alt` |
| `defaultOgImage` | `string` | — | Site fallback OG image when no `ogImage` or generated card exists |
| `jsonLd` | `boolean \| object` | `true` | Emit `Organization + WebSite(SearchAction) + Blog` on home and `BlogPosting + BreadcrumbList` on docs |
| `chinaSocialMeta` | `boolean` | `true` | Emit `itemprop`, `qq:*`, `weibo:*`, and `bdapp:*` sharing tags |
| `robots` | `boolean \| { extraRules?: string[] }` | `true` | Inject `/robots.txt` (skipped automatically if the site defines one) |
| `rss` | `boolean \| { title?, description?, limit?, contentPrefix? }` | `true` | Inject zero-dependency `/rss.xml` and RSS autodiscovery (skipped if site defines one) |
| `noindexUnlisted` | `boolean` | `true` | Emit `noindex, nofollow` on `unlisted: true` pages |
| `keywords` | `string \| string[]` | — | Optional `<meta name="keywords">` |
| `verification` | `{ google?, baidu?, bing?, yandex? }` | `{}` | Search engine site verification tags |

## GEO (`geo.*`)

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `rawMarkdown` | `boolean` | `false` | Opt-in `/raw/[...id].md`, `rel="alternate" type="text/markdown"`, and PageTitle Copy Markdown / Ask AI split button |
| `llms` | `boolean \| object` | `false` | Opt-in build-time `dist/llms.txt`, `dist/llms-full.txt`, and `dist/llms/{category}.txt` |
| `mcp` | `boolean \| object` | `false` | Opt-in Agent tab MCP link (`docHref` default `/use-mcp`) and optional `catalog.js` / `bodies.js` emission when `outDir` is set (see [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md)) |
| `author` | `{ name?, email?, url?, github? }` | `{}` | Author contact metadata for restricted notices and `llms.txt` |
| `restrictedPolicy` | `string` | — | Custom policy notice for `copyable: false && printable: false` pages |
| `restrictedPolicySummary` | `string[]` | — | Top-level policy bullet list for `llms.txt` exports |

## Front matter extensions (`./schema`)

Attach `docsSchema({ extend: folioSchema })` to enable these optional fields:

| Field | Type | Default | Purpose |
| --- | --- | --- | --- |
| `tocCompact` | `[number, number]` | — | `[level, every N]` collapses consecutive same-level TOC entries (`0` = deepest) |
| `printable` | `boolean` | `false` | Emits `/print/...` route and shows print trigger |
| `copyable` | `boolean` | `true` | Allows copying prose and exporting raw Markdown (`false` enables selection/copy guard) |
| `aiReadHref` | `string` | — | Overrides the URL passed to Ask AI prompts (e.g., pointing restricted pages to a public guide) |
| `cover` | `image \| string` | — | Full-width Notion-style cover banner above the title |
| `contentPassword` | `string` | — | Enables build-time content encryption with `encrypted: true` |
| `foldQuestionHeadings` | `boolean` | `false` | Enables folding sections under matching question headings |
| `tags` | `string[]` | `[]` | Page tags, also used for tag-intersection related posts |
| `pubDatetime` | `Date` | — | Publication date for sidebar and category sorting |
| `modDatetime` | `Date \| null` | — | Last modified timestamp |
| `unlisted` | `boolean` | `false` | Hides the page from sidebar, categories, RSS, and related posts, and emits `noindex` |
