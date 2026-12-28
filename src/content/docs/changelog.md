---
title: Changelog
description: "Compatibility requirements, new capabilities, behavior changes, and fixes included in the initial starlight-theme-folio 0.1.0 release."
pubDatetime: 2026-12-01T00:00:00Z
tags: [changelog, releases]
---

`v0.1.0` is the first release of `starlight-theme-folio` (npm package version `0.1.0`), consolidating everything from the standalone theme extraction through the current theme and demo sync. Setup steps live in the [installation guide](/getting-started/installation/), front matter fields in the [front matter reference](/reference/frontmatter/), CSS variables in the [CSS tokens reference](/reference/tokens/), and the full release document in [changelog/v0.1.0.en.md on GitHub](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md).

## v0.1.0

### Requirements

- Node.js matching the repository `engines` range (`>=22.23.4`).
- `astro >=7.0.0 <8` and `@astrojs/starlight >=0.43.0 <1`, with Starlight configured using `scopedStyleStrategy: "where"`.
- The theme ships TypeScript and Astro source directly and mounts inside Starlight's `plugins` array (`plugins: [folio()]`). It is a Starlight plugin, not a top-level Astro integration, so `astro add` is not the right install path.
- Extend Starlight's `docsSchema` with `folioSchema` to keep `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings`, and `contentPassword` in front matter.
- Optional peer dependencies are needed only for specific features: `satori`, `@resvg/resvg-js`, and `sharp` for OG share images, `svgo` for post-build SVG optimization, and `@modelcontextprotocol/server` for `/mcp` on sites with an SSR adapter.

### Added

#### Paper palettes and zero-JS code themes

- Four low-glare palettes (`gray`, `green`, `cream`, `dark`) plus `system` tracking, dark surfaces at `#161512` with `theme-color` `#1d1c18`, and an empty `ThemeProvider` override so Starlight's two-mode script never overwrites four-scheme state.
- Interruptible 420ms diagonal theme sweeps with `transitionSeq` guards and capture-phase cancellation; non-theme root view transitions run in `0s` while named shared-element morphs stay on.
- 12 Shiki themes (default `folio` plus 11 presets) switched via CSS variables with zero client re-highlighting, plus a split copy button for plain text and styled Word/RTF output with stable button dimensions.
#### Reading typography, fonts, and progress ring

- `ReaderPrefs` persists columns, content width, font size, `2.05` line height, `1.3em` block spacing, code theme, and 3-state tables (`wrap` / `full` / `scroll`), using custom listboxes with zero native `<select>` elements.
- 12 CJK and 8 Latin fonts load by `unicode-range` with sliced Chinese WebFonts, plus dedicated system font fallbacks for `ja`, `ko`, and `zh-TW`.
- Single-rAF reading progress ring on the header TOC pill and rail title row (ring on phones, ring plus percent on tablet and desktop), zero-reflow `BlockToc`, and H2–H4 default TOC depth.
#### 37 zero-framework Kit components and table solver

- 37 exports from `starlight-theme-folio/kit`, including `AudioPlayer`, structured `FileTree` (`FileTreeFolder` / `FileTreeFile`, per-field link override merging, extraction codes), `FuseButton` (countdown then `folio:fuse-confirm`, cancel by re-click or `Esc`) and `ButtonGroup`, `CopyPrompt` with the ```` ```prompt ```` fence, `RichTable`, `MindMap`, and `Tabs` with URL `#hash` deep links.
- Arbitrary container nesting with `.folio-prose-slot` prose re-entry and `folio:container-reveal` on reveal, 280ms smooth folding via `smooth-details`, and explicit-color global toast via `addToast`.
- One pure column-width solver (`lib/table-layout.ts`) shared by GFM tables, `<RichTable>`, and the ```` ```table ```` DSL, wrapped once in `.folio-table-box`.
- Build-time MDX-to-Markdown degradation (`build/mdx-degrade.ts`) shared by `/raw`, `llms*.txt`, and MCP corpora.
#### MindMap engine and unified watermark

- Pure-SVG MindMap engine with 14 layouts across ```` ```mindmap ```` fences, `<MindMap />`, and the opt-in `/mindmap` workbench, supporting JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, and SVG/PNG/JPG/PDF/offline HTML exports.
- Shared watermark kernel (`lib/watermark.ts`) across print preview, PDF, live MindMap viewports, and every export, with per-page opt-out; imports enforce MathML and URL allowlists and archive limits.
#### Categories, search, answers, and print

- Up to three category levels with uncategorized-page guards, `categories.groups` multi-board grouping, `links` shortcut entries, `redirectTo`, and locale-isolated opt-in `/archives` and `/tags` pages.
- Standalone `/search` page on Pagefind 1.6 with locale-isolated indexes, recursive category filters with OR semantics, and request-token stale-result protection; legacy `/docs/...` redirects cover all locale prefixes.
- `<details data-answer>` folding with header 3-state controls and end-of-page summaries, and the opt-in `/print/[...slug]` white-paper shell with full-width border-box tables, 3 image tiers, and eager image decoding.
#### Ten-locale UI dictionaries and demo mirrors

- 10 bundled UI label tables (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) with 223 keys and matching placeholders each; `zh-tw` and `zh-hant` resolve to Traditional Chinese.
- Demo site in 10 locales, each with a complete 64-page documentation mirror, localized navigation, sidebar, category tree, and footer; Traditional Chinese routes use the lowercase key `zh-tw` with `lang="zh-TW"`. See [internationalization](/features/i18n/).
#### SEO, GEO, MCP, and analytics

- Default OG metadata, JSON-LD, `/robots.txt`, and `/rss.xml`; opt-in OG share images, post-build SVGO, `/raw/[...id].md` mirrors, Ask AI split menu, `llms.txt` exports, static MCP corpora, and SSR `/mcp` with protected-body interception. Details in [SEO & GEO](/features/seo-geo/) and [Connect an Agent](/ai/connect/).
- Single-shot idle Umami script injection, single-fetch footer views/online counters without polling, and deduplicated virtual pageviews for workbench state changes.

### Changed

- **Visual and CSS contracts**: Component roots carry `not-content`; cards, callouts, and accordions share `--folio-pill-border` hairlines and `--folio-card-shadow` (removed in print); text links use accent-colored dashed underlines on hover while cards keep `text-decoration: none !important`.
- **Authoring rules**: Bold text in `.mdx` uses `<strong>`; callouts use native `:::note[Title]` or Kit `<Callout>`; every dropdown uses `SelectDropdown.astro` instead of native `<select>`.
- **Math and compatibility defaults**: Native zero-JS MathML (`perf.katexOutput: "mathml"`) with bundled `Latin Modern Math` WOFF2 and `<mtable>` alignment fixes; `compat.colorMixFallback` on by default; `compat.legacyBrowsers` and `compat.browserNotice` opt-in; `mathmlFallback` loads KaTeX styles only when `MathMLElement` is missing.
- **Performance and navigation**: `perf.*` switches for `prosePatch`, `contentVisibility`, and `sidebarLazy` (external `/sidebar-data.json` disallowed in `robots.txt`); 4px global scrollbars; view transitions with `toTransitionName(pathname)` and duplicate-name protection.
- **Demo architecture**: Task-oriented demo information architecture replacing the showcase gallery, and six single-topic homepage feature cards including a standalone LLM and agent card at `/ai/connect/`.

### Fixed

- Inlined split-copy caret SVG to fix overwritten icon styling; rewrote `FileTree` row anatomy and link merging; restored accurate TOC progress-ring values across breakpoints.
- Stopped the theme script from overwriting four-scheme palettes with two-mode values, and gated sidebar column reclamation behind `html[data-folio-prefs-ready]` to prevent blank SSR sidebars.
- Fixed `CopyPrompt` visibility by mounting the header copy runtime on `[data-folio-copy-prompt]` and binding its paragraph sizing to reader settings; fixed `FileTree` and `CopyPrompt` layout jitter in narrow columns and tabs.
- Switched build-time inline icons to `*.svg?raw` so small icons are not turned into data URIs that break `<use>` references.
- Fixed cross-locale issues: uppercase Traditional Chinese locale keys causing duplicate nested routes, unquoted colons in YAML descriptions, missing `PropsTable` header labels, `<label>` text parsed as JSX in Spanish and Russian examples, 50 broken in-page anchors each in Korean and Russian configuration guides, Portuguese print route prefixes, Spanish decimal commas in CSS, and stale 30-component or 90-icon counts.

### Quick start

Install the package and optional build peers only when needed:

- Package: run `npm install starlight-theme-folio` (or `bun add starlight-theme-folio`) in an existing Starlight site.
- Optional peers for OG and SVG optimization: `npm install -D satori @resvg/resvg-js sharp svgo`.
- Mount `folio()` in Starlight's `plugins` array and set `scopedStyleStrategy: "where"` in `astro.config.mjs`; full config snippets are in [Quickstart](/getting-started/quickstart/) and the [package README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md).
- Opt-in routes such as `/print`, `/mindmap`, `/archives`, and `/tags` stay off until enabled in `folio({ ... })`.

### Merged pull requests

The first release combines these upstream pull requests:

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): contributor guide and GitHub templates.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): standalone theme package extraction with custom dropdowns and SEO/GEO basics.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): bilingual demo site and GEO endpoints.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): theme visuals, Kit components, Markdown extensions, and reading upgrades.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): demo sync and homepage/category styling.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): split-copy caret fix, `FileTree` rewrite, and TOC progress ring.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): task-oriented bilingual demo information architecture.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): eight additional UI dictionaries and script-specific CJK font fallbacks.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): ten-locale demo wiring, eight 64-page documentation mirrors, and generalized pairing gates.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): homepage feature grid re-split with a standalone LLM and agent card.

### Verification

Checks run on the release branch:

- `npm run format:check`, `npm run lint`, and `npm run check:docs` (pairing, CJK typography, answer-leak protection, icon integrity, zero native selects, and description checks) all pass.
- `npm run check` (`astro check`) passes with 0 errors and 0 warnings.
- `npm run build` builds 2,260 pages without errors and emits `llms.txt` covering 630 documents; ten-locale smoke checks pass for home, guide, component, and print routes.
- `npm pack --dry-run` inside `packages/starlight-theme-folio` confirms `LICENSE`, `THIRD-PARTY-LICENSES.md`, and the package README are included and `node_modules` is excluded. Releases trigger manually from `.github/workflows/release.yml`.
