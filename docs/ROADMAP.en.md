# Roadmap

> This document is the design and implementation plan. Code rules live in [`AGENTS.md`](../AGENTS.md); configurable options live in [`reference/options.en.md`](reference/options.en.md).

English | [中文](ROADMAP.md)

## 1. Goal

Extract the theme layer of the private BrushUp site into an installable Starlight theme, `starlight-theme-folio`: colours and typography, header / sidebar / TOC, four accent schemes plus system, reader settings, answer folding, print export, 20 MDX components, and bilingual UI.

Release status: **on hold**. First make the repository publishable; do not publish to npm, deploy the demo, or open the upstream PR yet.

## 2. Naming

- Listing title `Starlight Folio`, npm package `starlight-theme-folio`.
- Description: `A paper-and-ink reading theme: warm light and charcoal dark schemes, a reader-settings panel, and optional answer folding.`
- Visual source: paper and ink — warm cream / charcoal neutral ramp plus bold hand-drawn strokes, sharing the Anthropic editorial illustration language.

## 3. Package boundaries

| Entry | Contents | Default |
| --- | --- | --- |
| Main package | Palette, font switching, layout, chrome, search page, ThemeSelect, reader settings, Kit components, en / zh-CN copy | On |
| `./answers` | `<details data-answer>` styling and the three-state toolbar toggle | Off |
| `./print` | Print shell styles, answer summary, answer tables | Off |
| `./schema` | Front matter extensions such as `tocCompact`, `printable`, `copyable`, `cover` | Off |
| `./categories` | Multi-level category pages and sidebar grouping (the tree comes from the site) | Off |
| `./build` | OG images, build performance, SVG optimisation (see §6) | Off |

A plugin cannot modify the content collection schema, so `./schema` must be wired by the consumer through `docsSchema({ extend: folioSchema })` in `content.config.ts`.

### 3.1 Branch model

| Branch | Holds only | Never holds |
|---|---|---|
| `main` | `packages/starlight-theme-folio/**`, `scripts/**`, `docs/**`, `AGENTS.md`, `README*`, licenses, changesets, CI | Landing page, demo content, demo icons and illustrations, screenshots, deploy config |
| `demo` | The demo Astro app (`astro.config.*`, `src/**`, `public/**`), demo content, landing page, icons and illustrations, screenshots, deploy config | Theme source (it consumes the package from main) |

- Sync direction is `main` → `demo`; theme work lands on main first and demo only follows.
- Demo files never enter main; theme files are never edited on demo alone.
- Documentation lives on main and the demo consumes it through a loader, never a copy.
- During the transition, `astro.config.mjs` and `src/` on main are a temporary development shell and are removed once `packages/` lands.

## 4. Port inventory

**Direct ports**: `palette.css`, `fonts.css`, `kit-base.css`, `doc-prose.css`, `kit.css`, the 20 Kit components, `BlockToc`, `SidebarSublist`, `Sidebar`, `MobileTableOfContents`, the empty `ThemeProvider`, `MobileMenuFooter`, `toc.ts`, `reader-prefs.ts`, `sliding-indicator.ts`, `question-fold.ts`, and the icon SVGs.

**Ports with rework**: `Header` (configurable nav), `Head` (split theme bootstrap from per-page CSS), `PageTitle` (drop site actions, hand print over to the print entry), `ThemeToggle` (split ThemeSelect from the settings panel), `Search` plus the `/search` page (injectRoute), `MarkdownContent`, `ReaderTip`, `Footer`, `answers-appendix`, `starlight-custom.css` (split into layout / chrome / base), `print-page.css`, `rehype-image-attrs`, `rehype-figure-math`.

**Demo site only**: home page, category / tag / archive pages, 404, demo illustrations, `categoryMap`, `sidebar.ts`.

**Never in this repository**: articles and exam papers, images, audio and video, vocabularies, llms / pagefind output, OG output, site verification files, the MCP endpoint, image-host credentials, site-specific SEO policy.

## 5. Hard problems

1. **Icon assets**: an npm package cannot write into the consumer's `public/`, so icons move to `assets/icons/*.svg` with `?url`; the two existing icon sources merge.
2. **Header navigation**: the original hardcodes site routes and Chinese labels; it must become a `nav` option with copy routed through `t()`.
3. **Namespaces**: every `--bu-*` / `bu-*` / `data-bu-*` becomes `--folio-*`; no compatibility layer.
4. **Four themes**: Starlight only knows `light | dark`; the theme takes over through an early Head script and an empty `ThemeProvider`. Guard the drift with `peerDependencies` and a `starlight-latest` matrix.
5. **Front matter**: fields such as `tocCompact` must come from `./schema`, otherwise zod strips them silently.
6. **Font licensing**: Maple Mono is OFL-1.1 and can ship; subsets with unclear provenance do not.
7. **Print routing**: the `print` option is off by default and detects route conflicts when enabled.
8. **Starlight internals**: `SidebarPersister`, virtual components, and `.sl-markdown-content` selectors all need a pinned version range.
9. **Size**: keep the main package CSS under 2500 lines, split into layout / chrome / prose / kit.
10. **Leak surface**: the demo and its screenshots must not include private content; build enhancements must not bake site data into the package.
11. **Search**: the entry and the page ship together; never ship the button alone.
12. **Chinese literals**: all component copy goes through `t()`; CI scans non-`/zh` routes for CJK.
13. **Reference drift**: the reference repo pins Starlight 0.42.6 while this repo runs 0.43.x; re-check props before porting.
14. **Multi-level categories**: the tree, category pages, and the sidebar must share one source; never keep copies, and never hardcode names or routes.
15. **Content gates**: Chinese typography and answer leaks need machine checks rather than review alone; scripts live in `scripts/`.

## 6. Build and large-document optimisation (new, all behind config switches)

Three parts of BrushUp's build pipeline are generic and content-independent, so they ship with the theme but stay **off by default**. Option shapes are in [`reference/options.en.md`](reference/options.en.md#build-enhancements).

### 6.1 OG images

- Approach: after `astro:build:done`, read the render manifest and render share images with `worker_threads`; satori emits SVG, sharp encodes JPEG (mozjpeg q78, progressive 4:2:0).
- The design canvas is 1200×630 and scales to 900×473; titles clamp to two lines, descriptions to three, tags stay on one line; a title hash picks a continuous colour field, stable per title.
- Switch: `build.og` (default `false`). Accepts `outDir`, `scale`, `concurrency`, `fonts`.
- Dependencies: `satori`, `sharp`, `@resvg/resvg-js` are optional peers installed on demand; a missing peer produces a readable error and never blocks the build.
- Constraints: fonts must be bundled or provided by the consumer; output is never committed; nothing beyond article metadata is read.

### 6.2 Build performance

- **Prose CSS patch**: replace three near-O(n²) Starlight prose selectors with equivalent tag selectors. If the upstream text is missing, warn and skip — never fail the build. Switch: `build.prosePerfPatch` (default `false`).
- **Data-store externalisation**: during build, bypass Vite's second pass over the huge `.astro/data-store` shards and externalise on demand. Switch: `build.dataStore: 'auto' | 'externalize' | 'off'` (default `'auto'`).
- **Deferred rendering**: `deferRender` is for dev and check only; builds stay eager and reuse `.astro/data-store` across runs. This belongs to the consumer's content config; the theme only documents the advice.

### 6.3 Inline SVG optimisation

- Approach: after build, walk inline `<svg>` blocks in `dist/**/*.html`, run SVGO (`preset-default` plus `multipass`), and keep the original whenever the result is not smaller; a failed block stays untouched.
- `cleanupIds` must stay off (it breaks `aria-labelledby`) and so must `removeDesc` (captions may live in `<desc>`); `<script>` / `<style>` literals and KaTeX output are skipped.
- Switch: `build.optimizeSvg` (default `false`); depends on the `svgo` devDependency.
- Acceptance: pixel-compare two large illustrations before and after; the maximum channel difference must be at most 1.

### 6.4 Large documents (runtime and styles)

- **Prose selector patch**: replace three near-O(n²) Starlight selectors with tag selectors; `perf.prosePatch` defaults to `'warn'`, and only `apply` rewrites the CSS; a mismatch warns and skips.
- **Off-screen rendering**: answer blocks, block math, tables, quotes, code blocks, and top-level paragraph lists use `content-visibility: auto` plus `contain-intrinsic-size`; screen only, disabled in print.
- **DOM size**: `headingLinks: false`; icons externalised through `?url`; `transition:animate="initial"`.
- **No runtime reflow**: TOC offset cache with rAF binary search; batched answer toggling through rAF; first-screen geometry deferred to rAF.
- **KaTeX**: `perf.katexOutput` defaults to `html`, dropping the MathML copy per formula.

### 6.5 Acceptance baseline

| Metric | Target |
| --- | --- |
| Long-document scroll frame | ≤ 60 ms (58k-node page) |
| Inline transition CSS | ≤ 0.2 MB |
| Formula page size | brotli −28% |
| Print completeness | No missing blocks in a long export |

## 7. Categories and search

### 7.1 Multi-level categories

- The site owns a category tree of at most three levels; the theme provides category pages and sidebar grouping and hardcodes no category names.
- Membership comes from longest-prefix matching over the document id's directory segments, independent of front matter; category pages and the sidebar must use the same tree.
- Routes: `/categories`, `/categories/{l1}`, `/categories/{l1}/{l2}`, `/categories/{l1}/{l2}/{l3}`; leaf pages list articles directly.
- Category pages set `pagefind: false`; legacy redirects belong to the site. Contract: [`subsystems/categories.en.md`](subsystems/categories.en.md).

### 7.2 Search UI

- `search: 'page'` injects a standalone `/search` page that queries the Pagefind index directly; the entry and the page ship together.
- Debounced input, request tokens dropping stale results, `?q=` prefill, `Esc` to clear, return-to-last-search, 10 results per page.
- Category chips support multi-select; filters fold on narrow screens and stick on wide ones; generated nodes use `is:global` styles under `folio-search-*`.
- Contract: [`subsystems/search.en.md`](subsystems/search.en.md).

## 8. Font switching

Chinese and Western choices are independent and combine into one body stack; every bundled font is woff2.

| Group | Option | Source |
| --- | --- | --- |
| Chinese | Song | System `Songti SC` / `SimSun` / `Noto Serif CJK SC` |
| Chinese | LXGW Neo ZhiSong | Bundled woff2 with a Song fallback |
| Chinese | Hei | System `PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC` |
| Chinese | Maple CN | Bundled woff2 with a Hei fallback |
| Chinese | LXGW WenKai | Bundled woff2 with a Kai fallback |
| Western | Serif | System `Georgia` / `Times New Roman` |
| Western | Sans | System `-apple-system` / `Segoe UI` / `Roboto` |
| Western | Mono | Bundled Maple Mono woff2 |

- Stack rule: `--sl-font: var(--folio-font-latin), var(--folio-font-cjk), generic fallback`; code and kbd stay mono and ignore the Western choice.
- Panel: a new "Fonts" group in the palette panel (appearance and reading settings), with two native `select`s labelled through `t()`; keys `folio-font-cjk` / `folio-font-latin`, attributes `data-folio-font-cjk` / `-latin`.
- Faces: a `woff2` path must end in `.woff2` or startup fails; `@font-face` uses `font-display: swap` with optional `unicode-range` slices.
- Loading: system stacks make no requests; bundled faces load only when selected; preload the Latin mono face only.
- Size: a full CJK family is about 10 MB and never ships whole; slice by GB2312 plus common punctuation, capping each family at 4–6 MB; the default package ships only Latin mono (about 120 KB).
- Print: the print shell reads the same keys and variables, so exported PDFs match the screen choice.
- Licensing: Neo ZhiSong is IPA Font License 1.0 (subsetting counts as modification), WenKai is OFL 1.1 with reserved names, Maple is OFL 1.1.

Contract details: [`subsystems/fonts.en.md`](subsystems/fonts.en.md).

## 9. Documentation and demo

- Documentation layout: `docs/{user, develop, reference, subsystems}` plus `docs/i18n/`; Chinese is the source, English mirrors as `.en.md`, and `.i18n.yaml` records the pair; the gate is `scripts/i18n-check.mjs`.
- Content gates: `scripts/check-cjk.mjs` (full-width quotes, half-width punctuation) and `scripts/check-answers.mjs` (bare details, hand-written controls, visible answers); the combined entry is `bun run check:docs`.
- The demo is split into four layers: `/` landing, `/docs` (consuming the repository `docs/` one to one), `/examples` (nine live pages), and `/changelog`; Chinese mirrors under `/zh/**`. These files live on the `demo` branch only; deployment is deferred.
- Upstream screenshot requirement: 1280×720 PNG, one light and one dark, named `<name>-light.png` / `<name>-dark.png`.

## 10. Internationalisation

- The theme ships en / zh-CN copy through `injectTranslations` in the `i18n:setup` hook; component copy always goes through `Astro.locals.t()`.
- Language switching reuses Starlight's built-in `LanguageSelect`, placed in the top-right of the header; a Header override must put it back.
- Optional `langPref`: redirect by `folio-lang` only when the user has explicitly chosen a language; never redirect by IP or `Accept-Language`.
- Consumers own content mirroring and sidebar `translations`; `/search` and the print page resolve the locale themselves.

## 11. Illustrations

The style follows Anthropic's editorial illustration structure: a full-bleed opaque colour field, an irregular ivory carrier shape (55%–80%), and bold near-black hand-drawn lines (ink `#141413`, carrier `#FAF9F5`). One accent family per image.

- Deliverables: four home feature illustrations (160×160), a hero (560×440), an empty state (200×200), and an OG fragment (1200×630).
- SVG constraints: only `path` / `rect` / `circle`; `stroke-linecap="round"`; three stroke widths per image; no filters, gradients, `<text>`, or external references; colours come from `var(--art-*)`.
- Dark mode darkens only the colour field (8–12 lightness points); the carrier and strokes never invert.

## 12. Phases

| Phase | Contents | Done when |
| --- | --- | --- |
| P0 | Repository skeleton, plugin shell, minimal demo page, create the `demo` branch | `bunx astro build` passes |
| P1 | Skin, ThemeSelect, `/search` page, category pages and sidebar grouping | Four schemes plus system toggle correctly; search and three-level categories work |
| P2 | Reader settings, accents, answer folding, Kit, i18n copy, four Markdown plugins, content gates, font switching | Language switching works, fonts match in print, `check:docs` is green |
| P3 | Print entry | `/print/...` works and exported PDFs are black on white |
| P4 | Build enhancements (OG / prose patch / SVG optimisation) | All three default off, each verifiable when enabled |
| P5 | Demo content, illustrations, screenshots, changesets, README | Repository is publishable |

## 13. Release checklist (on hold)

1. Publish to npm (`publishConfig.access: public`; `keywords` include `starlight`, `starlight-theme`, `withastro`).
2. Deploy the demo; point README and `homepage` at it.
3. Install the package in the upstream demo project and capture 1280×720 light and dark screenshots.
4. Append a PR entry to the end of the themes list in `withastro/starlight`.
5. Licensing: MIT plus `THIRD-PARTY-LICENSES.md`.

## 14. Decisions

| Topic | Decision |
| --- | --- |
| Name | Starlight Folio |
| Scope | Full: skin, reader settings, four accents, system, answer folding, all Kit components, print, bilingual |
| Language | Bilingual: `root` = English, `zh` = Simplified Chinese |
| Search | Standalone `/search` page powered by Pagefind; UI contract in §7.2 |
| Categories | Multi-level category pages plus sidebar grouping; the tree comes from the site; contract in §7.1 |
| Content gates | Three scripts for Chinese typography, answer leaks, and bilingual pairing; `bun run check:docs` |
| Icons | Independent SVGs through `?url`; no astro-icon |
| Theme picker | Project-styled dropdown with `system` first |
| Fonts | Five Chinese choices (Song / Neo ZhiSong / Hei / Maple CN / WenKai) and three Western choices (serif / sans / mono), all woff2 |
| Build enhancements | OG, prose CSS patch, SVG optimisation; all off by default, config switches |
| License | MIT; OFL-1.1 fonts and ISC / MIT icons listed separately |
| Release | On hold |
