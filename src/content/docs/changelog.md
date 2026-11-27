---
title: Changelog
description: Versioned history, breaking changes, migration notes, and related documentation for starlight-theme-folio.
---

All notable changes to `starlight-theme-folio` are documented here. The package version is currently `0.1.0` (not yet published to npm); shipped post-extraction work sits cleanly under `[Unreleased]` while `[0.1.0]` captures the initial standalone baseline.

## [Unreleased]

### Added

- **SEO & GEO subsystem (`seo.*` / `geo.*`)**:
  - Default-on SEO in `Head.astro` (title deduplication with `homeTitle`, structured OG/Twitter metadata, China social meta, Schema.org JSON-LD `Organization` / `WebSite` / `BlogPosting` / `BreadcrumbList`, `unlisted` `noindex`, search-engine verification) plus auto-skipped `/robots.txt` and zero-dependency `/rss.xml`.
  - Opt-in GEO: `/raw/[...id].md` with RFC 8288 `<link rel="alternate" type="text/markdown">`, PageTitle "Ask AI" split menu (4 Web AI providers + 8 Agent deeplinks), `dist/llms.txt` / `llms-full.txt` / `llms/{category}.txt` exports, and MCP `catalog.js` / `bodies.js` corpus generation paired with a 12-platform self-hosting guide.
  - Shared `lib/ai-prompts.ts` prompt generator: automatically appends the anti-copy / anti-verbatim-output guard to both "Ask AI" and `McpExample` prompts on protected pages (`copyable: false` or explicit `printable: false`), while keeping ordinary docs unguarded.
- **Custom dropdowns & unified active indicator**:
  - Replaced Starlight's native `<select>` language switcher with an icon-only custom `LanguageSelect` dropdown (superseding the original plan to reuse Starlight's built-in control).
  - Replaced native `<select>` font pickers in `ReaderPrefs` with accessible custom `listbox` menus, and unified `ThemeSelect`, `LanguageSelect`, and font menus on the shared `.folio-menu-option` active rail indicator (removing checkmarks).
- **6th CJK font (`LXGW Neo XiHei`)**: registered `xi-hei` via on-demand `cn-font-split` sliced CSS (`font-display: swap`, IPA Font License 1.0) with a system Heiti fallback stack.
- **Configurable 2×2 `Footer` & deferred Umami analytics (`footer.analytics`)**: theme-native idle-loaded tracking scripts and views/online stats after `window.load`, respecting `localStorage["umami.disabled"] === "1"`, 60s caching, and 6s timeouts.
- **Unified locale & 404 exports**: added `starlight-theme-folio/locale` and `starlight-theme-folio/i18n` subpath exports, centralized locale resolution across `/search`, `/print`, `/categories`, and custom `404` pages, and added `buildNotFoundLocaleManifest` / `syncNotFoundLocale`.
- **Content & component additions**:
  - Multi-tab fenced Markdown code blocks (`<!-- folio-code-tabs -->` via `remarkCodeTabs`) sharing the `CodeBlock` runtime, plus a `compact` Hero variant.
  - Touch- and keyboard-accessible abbreviation popovers (`remark-abbreviations`).
  - Build-time `categories.onUncategorized` validation (`"off" | "warn" | "error"`) and icon asset verification (`scripts/check-icons.mjs` across 59 normalized SVGs including LobeHub MIT AI brand icons).
  - Split the Kit demo showcase into 5 categorized bilingual reference pages under `examples/kit/`.
- **BrushUp 11.24–11.27 UI, math, table, print, and navigation sync**:
  - **22nd Kit component (`SelectDropdown`)**: fixed-position auto-flipping custom dropdown backed by `.tab-glider` sliding highlights, full keyboard navigation, and programmatic helpers (`lib/select-dropdown.ts`), alongside `Badge variant="ink"`, `LinkCard` `icon` prop/slot, `PostRows`, `x` / `copyright` footer icons (61 total verified icons), dynamic footer year sync, and optional `footer.poweredBy`.
  - **8-color highlighters & CelestPlume callouts**: upgraded `remark-marker` to 8 dark/light/print-safe highlighter tokens (`yellow`, `orange`, `blue`, `cyan`, `green`, `purple`, `red`, `accent`) plus semantic aliases (`note` → purple; bare defaults to `orange`), and unified screen + print Starlight asides in `styles/callout.css`.
  - **Smart tables (`markdown.tableLayout`) & 3-state table display mode**: added `rehype-table-layout` (`.folio-table-wrap`, `.folio-table--fit` / `--fixed` / `--dense`, `.folio-th--wrap`, `<wbr>` break hints) synced with ReaderPrefs' `wrap` / `full` / `scroll` switcher (`folio-table-mode`).
  - **0-JS MathML default & Latin Modern Math**: switched `perf.katexOutput` default to `"mathml"` with bundled `Latin Modern Math` WOFF2 + GUST license (`styles/mathml.css`), eliminating `katex.min.css` overhead and excluding `.katex-mathml` / `math annotation` from Pagefind.
  - **Print PDF reliability & 3-tier image sizing**: added eager image promotion + `waitForPrintImages` before `window.print()`, 3-tier print image sizing (`compact` / `auto` / `full` via `folio-print-img-size` & `?img=`), single-column `column-count: auto`, full-width `border-collapse` tables, split heading/answer pagination, and wider vertical `Timeline` year gutter.
  - **Mobile drawer, categories, pagination & 404 prediction**: rewrote `<50rem` mobile drawer via `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `.main-frame` `inert` focus trap, eliminating iOS Safari Popover conflicts), extracted shared `styles/scrollbar.css`, upgraded `CategorySubTree` (L2/L3/L4+ 1/2/3-col bordered grids), mutually exclusive `CategoryCard`, bordered 2-col `Pagination` & `RelatedPosts` (hybrid IDF scoring + deterministic height-paired rows), and added `lib/url-prediction.ts` with confidence-gated `ink` "Best match" badge, `footer.relatedPosts.pathAliases`, and 1/2/3-col 404 subcategory grids.
  - **Dark charcoal palette & prose spacing**: calibrated dark canvas to `#161512` (`theme-color: #1d1c18`), elevated dark `::selection` & `.tab-glider`, set prose `line-height: 2.05` and default block gap to `1.3em`, and moved `<meta name="theme-color">` ahead of the Head bootstrap script.
  - **CDN cache headers guide**: documented tiered `Cache-Control` rules for `/llms*`, `/raw/*`, `/rss.xml`, `/sitemap*`, `/categories/*`, `/print/*`, and `/pagefind/*` plus Cloudflare `_headers` stacking caveats in `docs/subsystems/build-perf`.

### Changed

- **Default fonts & candidate order**: defaulted CJK to `hei` (Heiti) and Latin to `mono` (Monospace) via explicit default IDs rather than array indices; ordered CJK candidates as `hei`, `song`, `wen-kai`, `zhi-song`, `xi-hei`, `maple-cn` and Latin as `mono`, `sans`, `serif`.
- **Font isolation & on-demand loading**: enforced strict `LATIN_UNICODE_RANGE` codepoint isolation across all built-in Latin faces so CJK and Latin switches never interfere; moved CJK WebFonts from bundled `.woff2` files to on-demand `cn-font-split` sliced CDN stylesheets (zero initial external font requests).
- **Print typography & appendix parity**: introduced dedicated `--folio-print-font-{body,heading,ui,mono}` tokens and unified answer detection and `[hidden]` visibility across `ReaderPrefs` and `/print/[...slug]`.
- **Search & category parsing**: stripped locale prefixes before category tree matching, isolated Pagefind 1.6 indexes per locale, added hierarchical OR category chips and section `sub_results` hits, and mapped top-level `MCP Guide` and `Changelog` sections cleanly.
- **Kit & chrome rewrites**:
  - Rewrote `Timeline` across screen, fullscreen, and print; fixed `Steps` connector geometry from bullet center to next item top (with background-free print border support).
  - Rewrote `CardGrid` and `/categories` index to BrushUp's column-adaptive multi-column layout (`column-count: 2/3`) to eliminate uneven row voids while preserving `break-inside: avoid` in print.
  - Decoupled `McpExample` clipboard copying from the rotating showcase animation into a fixed 2-line site-domain + placeholder template with zero-jitter in-place icon feedback.
  - Upgraded `RelatedPosts` to a shared 6-item ranking engine supporting both doc entries and 404 path hints; unified header control radii to 8px (`--folio-radius-control`) and nested menu items to 6px.
  - Rewrote `ImageZoom` lightbox sizing, focus restoration, and error fallbacks; unified `Preview` to accept a default slot and `title`.
- **Documentation & positioning**: aligned package description, READMEs, and demo landing copy around paper-and-ink long-form reading paired with a high-performance Starlight framework; retired `docs/ROADMAP.md` and `docs/DEMO-ROADMAP.md` after migrating durable contracts, benchmarks, and release specs into subsystem, reference, and contributing docs.

### Fixed

- **Reader settings & print controls**: honored `[hidden]` on `.folio-prefs-section` and `.print-control` so "Auto-detect answer tables" and "Columns per row" appear strictly in end-of-page summary mode.
- **Print answers appendix**: removed dead `.is-active` CSS dependency on `.print-answers-appendix`, set `data-format="table" | "list"` on `#print-answers-list` so multi-column printing never splits objective tables, and aligned print CSS selectors with `.print-appendix-*` classes.
- **Dual-icon toolbar buttons**: removed the competing `display: block` specificity override on `.folio-code-toolbtn svg` that showed both copy and check icons in `Timeline`; upgraded `Mermaid` copy to dual icons with `WeakMap` timers (fixing double-click lockup), added `Icon.eyeOff` + `aria-pressed` to `EncryptedContent`, and hardened `PageTitle` copy icon specificity.
- **View Transitions & static 404**: copied `data-folio-default-*` / `data-folio-valid-*` font attributes across `astro:before-swap`, fixed hyphen-digit `dataset` mismatch on static 404 routes, guaranteed `tabindex` on zoomable images before opening the lightbox, fixed absolute `aiReadHref` handling in client `PageTitle` links, and guarded Vite `assetsInlineLimit` so SVG sprites are never inlined into `data:` URIs.
- **Packaging & formatting**: declared runtime `hast-*` / `unist-*` dependencies explicitly in `packages/starlight-theme-folio/package.json` and excluded `.mdx` from Prettier formatting to preserve Markdown inside JSX.

### Breaking Changes

- **`perf.prosePatch` replaces draft `build.prosePerfPatch`**: the early roadmap draft name `build.prosePerfPatch` never shipped; use `perf.prosePatch` (`"off" | "warn" | "apply"`, default `"warn"`).
- **Strict font resource validation**: custom WebFont entries declaring a non-built-in `family` now throw at startup unless `woff2` or `stylesheet` is provided.
- **`printable` schema default removed**: `folioSchema` now defines `printable: z.boolean().optional()` (omitted = `undefined`, ordinary doc) so only explicit `printable: false` or `copyable: false` triggers the protected-article AI/MCP prompt guard.
- **Native footer analytics**: `footer.analytics` replaces site-level `Footer` wrapper workarounds for Umami tracking.

### Migration Notes

1. Confirm `astro.config.mjs` sets `scopedStyleStrategy: "where"` and `markdown: { processor: unified({}) }` when using Folio Markdown plugins.
2. Ensure `src/content.config.ts` extends Starlight's schema with `docsSchema({ extend: folioSchema })`.
3. If your site wrapped `Footer.astro` solely for Umami analytics, move `websiteId`, `shareUrl`, and `scripts` into `folio({ footer: { analytics } })` and drop the custom wrapper.
4. If your site defines custom CJK or Latin WebFonts in `fonts`, make sure every custom `family` includes `woff2` or `stylesheet`, and explicitly set `fonts.default` if you prefer Songti + Serif over the new Heiti + Monospace defaults.
5. Update any internal links pointing to `/docs/roadmap/` to `/changelog/` or `/docs/subsystems/` (static redirects from `/docs/roadmap` and `/zh/docs/roadmap` are active on the demo site).

### Related Docs

- [Installation & schema setup](/docs/user/installation/)
- [Options reference](/docs/reference/options/)
- [Design tokens](/docs/reference/tokens/)
- [Subsystem contracts](/docs/subsystems/)
- [MCP self-hosting guide (12 platforms)](/docs/user/mcp-deployment/)

## [0.1.0] — Initial Extraction Baseline

### Added

- **Standalone package & subpath exports**: extracted `starlight-theme-folio` with `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, and `./build` entrypoints.
- **Paper-and-ink theme system**: four neutral accent palettes (`gray`, `green`, `cream`, `dark`) plus `system` preference syncing, diagonal View Transition sweeps, and an empty `ThemeProvider` override preventing Starlight's two-mode script from clobbering Folio schemes.
- **Reader settings & Chrome overrides**: `ReaderPrefs` popover (column layout, content width reclamation, header toggles, font size, paragraph spacing, font switcher), `Head`, `Header`, collapsible `Sidebar` with native popover drawer, zero-reflow `BlockToc` with `tocCompact`, `PageTitle` cover parallax, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts`, and `Footer`.
- **Answers & standalone print**: `<details data-answer>` contract, header 3-state answer control, 4-state defaults, end-of-page appendix builder, and standalone white-paper `/print/[...slug]` shell with build-time route conflict checks.
- **Search, categories, Kit, and Markdown**: dedicated Pagefind `/search` route, multi-level `/categories` routes, 21 zero-framework MDX Kit components (`Tabs`, `TabItem`, `Steps`, `FileTree`, `CardGrid`, `CodeBlock`, `Timeline`, `Accordion`, `AccordionItem`, `Preview`, `PropsTable`, `Badge`, `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent`, `McpExample`), Markdown plugins (`includes`, `marker`, `abbreviations`, `imageZoom`, `figureMath`, `mermaid`, `imageAttrs`), and Expressive Code plugins.
- **Large-document engineering & bilingual dictionaries**: `perf.*` switches, opt-in `build.*` hooks (`og`, `dataStore`, `optimizeSvg`), built-in `en` / `zh-CN` dictionaries via `i18n:setup`, and zero-dependency `check:docs` verification scripts.

### Breaking Changes

- **Clean `--folio-*` namespace**: adopted `--folio-*`, `folio-*`, and `data-folio-*` identifiers across all styles, DOM attributes, and `localStorage` keys with zero legacy private-repo prefixes.
- **Platform baseline**: requires Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, and `scopedStyleStrategy: "where"`.

### Related Docs

- [Repository map](/docs/develop/repo-map/)
- [Verification & benchmarks](/docs/develop/testing/)
