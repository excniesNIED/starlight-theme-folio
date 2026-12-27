---
title: Changelog
description: Unreleased development history, breaking changes, migration notes, and related docs for starlight-theme-folio.
pubDatetime: 2026-12-01T00:00:00Z
tags: [changelog, releases]
---

All notable changes to `starlight-theme-folio` are consolidated under `[Unreleased]` while the package remains pre-release (`0.1.0` has not yet been published to npm).

## [Unreleased]

### Added

- **Standalone package & paper-and-ink theme system**:
  - Extracted `starlight-theme-folio` with `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n`, and `./build` subpath exports.
  - Built four low-glare paper-and-ink schemes (`gray`, `green`, `cream`, `dark` calibrated to `#161512` with `theme-color: #1d1c18`) plus `system` syncing, diagonal View Transition sweeps, and an empty `ThemeProvider` override so Starlight's two-mode script never clobbers four-scheme themes.
  - Built `ReaderPrefs` (column layout, content width reclamation, header visibility, 3-state table display, independent CJK/Latin fonts, code highlight theme, font size, `2.05` prose line-height, and `1.3em` default block gap) and Chrome overrides (`Head`, `Header`, collapsible `Sidebar`, `PageFrame`, `MobileMenuToggle`, zero-reflow `BlockToc` with `tocCompact`, `PageTitle` cover parallax, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts`, and 2×2 `Footer`).
- **12 zero-JS Shiki code themes & Split Copy Button**:
  - Added a semantic Shiki theme engine (`styles/code-themes.css`) offering the palette-aligned `folio` default code theme plus 11 curated Shiki themes switchable in both `ThemeSelect` and `ReaderPrefs` via pure CSS custom properties with zero client JS re-highlighting.
  - Upgraded Expressive Code copy controls with a Split Button supporting `styled` (Word/RTF rich-text HTML) and `plain` text copy modes.
- **Pure-SVG MindMap engine, `/mindmap` workbench & `FullscreenShell`**:
  - Added `components/FullscreenShell.astro` for standalone fullscreen workspaces and opt-in `mindmap: true` (`/mindmap`) workbench routing.
  - Built a pure-SVG MindMap engine (`lib/mindmap/`, `<MindMap />`, and pure-HAST ```` ```mindmap ```` fences with in-memory Vite dev middleware & `outDir/mindmap-data/*.json` emission—zero `public/` pollution) featuring 14 layouts, inline editing, CJK IME guards, drag-and-drop, search, formula/code/image/nested-map nodes, 8+ import/export formats (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io), and preview-faithful SVG, PNG, transparent PNG, JPG, PDF, vector PDF, and offline interactive HTML exports with embedded fonts.
- **Unified configurable watermark (`watermark`)**:
  - Built a single watermark rendering kernel (`lib/watermark.ts`) supporting `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`), and per-target toggles, shared across `/print/` preview & PDF, live MindMap viewports, exported SVG/PNG/JPG/PDF, and offline HTML (including its in-viewer Export SVG), with per-page `watermark: false` opt-out.
- **30 zero-framework Kit components & arbitrary container nesting**:
  - Shipped 30 MDX components from `starlight-theme-folio/kit`: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (fixed-position auto-flipping menu + icon-only mode), `Tabs`, `TabItem` (with URL `#hash` direct-linking and `folio:container-reveal` hidden-container notifications), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (single, multi-tab, `compact`), `Timeline`, `Accordion`, `AccordionItem` (with scoped nested `exclusive`), `Preview`, `PropsTable`, `Badge` (including `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent`, and `McpExample`.
  - Unified `.folio-prose-slot` re-entry, isolated `--folio-cell-bg` vs `--folio-surface-bg` tints, and site-wide smooth popover motion (`lib/popover-manager.ts`, zero native `<select>` elements).
- **Markdown extensions & smart tables**:
  - Added pure-HAST ```` ```table ```` block-level DSL (`remark-table`), smart table layout (`rehype-table-layout` with `.folio-table-wrap`, fit/fixed/dense modes, `<wbr>` break hints, and `rowspan` alignment), `remark-includes`, 8-color highlighters (`remark-marker` with semantic aliases), touch/keyboard `remark-abbreviations`, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid`, and `rehype-image-attrs`.
  - Switched `perf.katexOutput` default to zero-JS native `"mathml"` with bundled `Latin Modern Math` WOFF2 (`styles/mathml.css`) and Pagefind exclusion of `.katex-mathml` / `math annotation`.
- **Navigation, discovery & print**:
  - Added opt-in `/archives` chronological timelines, `/tags` and `/tags/[tag]` topic pages, `PostRows` with sticky dates and vertical dividers, multi-level `/categories` with build-time `onUncategorized` guards, locale-isolated Pagefind 1.6 `/search`, bilingual `/about` showcase, and 404 URL prediction (`lib/url-prediction.ts`) with confidence-gated `ink` "Best match" badges and `pathAliases`.
  - Built `<details data-answer>` folding, header 3-state controls, end-of-page appendices, and standalone `/print/[...slug]` white-paper export with eager image decoding (`waitForPrintImages`), full-width print tables, 3-tier print image sizing (`compact` / `auto` / `full`), and route conflict guards.
- **SEO, GEO, MCP, single-shot Umami analytics & quality gates**:
  - Added default-on Head SEO, JSON-LD, `/robots.txt`, `/rss.xml`, and opt-in `/raw/[...id].md` (with zero-dependency `build/mdx-degrade.ts` MDX-to-Markdown degradation across `/raw`, `llms*.txt`, and MCP), PageTitle "Ask AI" split menus, `llms.txt` suites, MCP corpus generators (`catalog.js` / `bodies.js`) with a 12-platform self-hosting guide, and protected-content AI/MCP guards (`lib/ai-prompts.ts`).
  - Added `footer.analytics` with single-shot on-entry Umami stats (`cacheTtlMs: 0`, zero background polling, displaying `Views` and `Online` past-hour visitors), shared `scheduleFolioAnalytics` across `Footer.astro` and `FullscreenShell.astro`, virtual pageview reporting (`trackFolioPageview` wired into MindMap workbench query changes), and `localStorage["umami.disabled"] === "1"` suppression.
  - Added tiered CDN `public/_headers` and 6-gate `check:docs` (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` across 90 SVGs, `check:select`, and `check:desc`) backed by `AGENTS.md`.

### Changed

- **Default fonts & unicode isolation**: defaulted CJK to `hei` (Heiti) and Latin to `mono` (Monospace) via explicit default IDs; enforced strict `LATIN_UNICODE_RANGE` isolation across all Latin faces and moved all 4 CJK WebFonts (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) to on-demand `cn-font-split` sliced CDN stylesheets (zero initial external font requests).
- **Custom dropdowns & unified active indicator**: replaced Starlight's native `<select>` language switcher with an icon-only custom `LanguageSelect` dropdown and unified `ThemeSelect`, `LanguageSelect`, `SelectDropdown`, and ReaderPrefs pickers on the shared `.folio-menu-option` left accent rail.
- **Mobile drawer, cards, pagination & related posts**: rewrote `<50rem` mobile drawer via `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `.main-frame` `inert`), upgraded `CardGrid` and `/categories` to column-adaptive multi-column layouts (`column-count: 2/3`), upgraded `Pagination` and `RelatedPosts` to single-frame bordered 2-column grids with hybrid IDF scoring and build-time height pairing, and updated default footer attribution to `Starlight Folio` with X social support.
- **Documentation & positioning**: aligned READMEs, package description, `/about`, and homepage around paper-and-ink reading paired with a high-performance Starlight documentation framework; retired legacy roadmap drafts after migrating durable contracts into subsystem and reference docs.

### Fixed

- **BlockTOC & View Transitions**: fixed 5 `BlockToc` issues (heading depth alignment defaulting to H2–H4, jump-level guide lines, scroll active tracking, fold persistence, and ClientRouter cleanup), added intra-page duplicate `view-transition-name` guards across `CategoryCard` and `PostRows`, synced `data-folio-default-*` / `data-folio-valid-*` font attributes across `astro:before-swap`, and fixed static 404 hyphen-digit `dataset` keys.
- **Print, tables & nested containers**: enforced full-width tables in print preview, fixed `rowspan` collapse in `rehype-table-layout`, calibrated print timeline vertical gutter (`left: 0.25rem`), honored `[hidden]` on `.folio-prefs-section` and `.print-control`, removed dead `.is-active` on `.print-answers-appendix`, fixed hidden-tab Mermaid rendering via `folio:container-reveal`, and fixed nested `<Accordion exclusive>` scope bleed.
- **Toolbar icons & assets**: removed competing `.folio-code-toolbtn svg` specificity overrides, fixed double-click lockup in `Mermaid` copy with `WeakMap` timers, added `Icon.eyeOff` + `aria-pressed` to `EncryptedContent`, guarded Vite `assetsInlineLimit` so SVG sprites are never inlined into `data:` URIs, and explicitly declared runtime dependencies (`shiki`, `fflate`, `hast-*`, `unist-*`).

### Breaking Changes

- **Clean `--folio-*` namespace & platform baseline**: requires Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"`, and uses `--folio-*` / `folio-*` / `data-folio-*` identifiers across all styles, attributes, and storage keys.
- **`perf.prosePatch` & strict font validation**: uses `perf.prosePatch` (`"off" | "warn" | "apply"`, default `"warn"`), and custom non-built-in `fonts` families throw at startup unless `woff2` or `stylesheet` is provided.
- **`printable` schema optionality & native `footer.analytics`**: `folioSchema` defines `printable: z.boolean().optional()` so only explicit `printable: false` or `copyable: false` triggers protected-content AI/MCP guards; `footer.analytics` replaces custom `Footer` wrappers for Umami tracking.

### Migration Notes

1. Confirm `astro.config.mjs` sets `scopedStyleStrategy: "where"` and `markdown: { processor: unified({}) }` when using Folio Markdown plugins.
2. Ensure `src/content.config.ts` extends Starlight's schema with `docsSchema({ extend: folioSchema })`.
3. Move any custom Umami `Footer` wrapper config (`websiteId`, `shareUrl`, `scripts`) into `folio({ footer: { analytics } })`.
4. Ensure custom WebFont entries in `fonts` include `woff2` or `stylesheet`, and set `fonts.default` explicitly if you prefer Songti + Serif over Heiti + Monospace.
5. Update legacy `/docs/roadmap/` links to `/changelog/` or `/docs/subsystems/`.

### Related Docs

- [Installation & schema setup](/docs/user/installation/)
- [Options reference](/getting-started/configuration/)
- [Design tokens](/docs/reference/tokens/)
- [Subsystem contracts](/docs/subsystems/)
- [Repository map](/docs/develop/repo-map/)
- [Verification & benchmarks](/docs/develop/testing/)
- [MCP self-hosting guide (12 platforms)](/docs/user/mcp-deployment/)
