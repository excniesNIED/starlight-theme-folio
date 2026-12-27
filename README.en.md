# Starlight Folio

> A reading-friendly, high-performance, component-rich docs framework for Astro Starlight: paper palettes, isolated fonts, adjustable typography, and white-paper print serve long-form reading; zero-JS math and code highlighting, large-document scroll optimization, and tiered caching serve speed; dozens of zero-framework MDX components and a MindMap workbench serve authoring, with unified watermarks, Pagefind search, and SEO/GEO/MCP alongside.

English | [中文](README.md)

**Status: extracted and publish-ready (release on hold).** The standalone theme package lives under `packages/starlight-theme-folio/`; npm publishing, demo deployment, and the upstream Starlight PR remain on hold (see [`CONTRIBUTING.md`](CONTRIBUTING.md)). Subsystem contracts live in [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md).

## What it includes

- **Four paper-and-ink schemes + 12 zero-JS Shiki code themes**: gray, green, cream, and dark low-glare palettes plus system tracking, driven by smooth site-wide popover motion and shared active rails in `ThemeSelect`; ships a palette-aligned `folio` default code theme plus 11 curated Shiki themes switched purely via CSS custom properties with zero client JS re-highlighting, paired with an Expressive Code split copy button: the left half copies plain text, the right caret opens the styled Word/RTF menu.
- **Reader settings & 12 CJK + 8 Latin isolated font switching**: persisted content width, column visibility, 3-state table display mode, font size, line/block spacing, and code theme; 12 CJK choices (`hei`, `song`, `kai`, `fangsong`, `smiley`, `wen-kai`, `sarasa`, `siyuanhei`, `siyuansong`, `zhi-song`, `xi-hei`, `maple-cn`) and 8 Latin choices (`mono`, `sans`, `serif`, `inter`, `geist`, `jetbrains`, `firamono`, `sourceserif`) isolated by strict `unicode-range`, defaulting to Heiti + Monospace with zero initial external font requests, on-demand sliced CJK WebFonts, and zero native `<select>` elements site-wide.
- **Multi-level categories, link entries, archives, tags & Pagefind 1.6 search**: up to 3-level category trees with build-time uncategorized guards, `categories.groups` multi-board grouping on the category index, and `links` external/shortcut link entries attached to category paths without placeholder articles; opt-in `/archives` and `/tags` plus a dedicated locale-isolated `/search` page with a multi-select recursive category filter tree (subtree counts and Pagefind `any` OR filters).
- **Answer folding, white-paper print & unified watermarks**: the `<details data-answer>` contract, header 3-state toggle, smooth folding animations (`initSmoothDetails`), end-of-page summary tables, and a standalone `/print/...` shell that matches the active theme on screen, prints black on white with full-width shadow-free tables, eagerly decodes images before PDF export, and supports 3-tier print image sizing; unified configurable watermarks shared across print, PDF, live MindMap viewports, and every MindMap export.
- **Pure-SVG MindMap engine & fullscreen workbench**: supports ```` ```mindmap ```` fences, `<MindMap />` embeds, and an opt-in `/mindmap` fullscreen workbench built on `FullscreenShell`, with 14 layouts, inline editing, search, drag-and-drop, math/code/image/nested-map nodes, multi-format import/export (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io), and preview-faithful SVG, PNG, transparent PNG, JPG, PDF, vector PDF, and offline interactive HTML exports with embedded fonts and unified watermarks.
- **37 zero-framework Kit components & unified table solver**: `AudioPlayer` (playlists, 0.1–3.0x rate popover, bilingual LRC lyrics), `FileTree` with links/extraction codes/cloud headers, right-aligned download pills and round external-link buttons, plus `FileTreeFolder`/`FileTreeFile`, `FuseButton` countdown undo and `ButtonGroup`, `CopyPrompt` and ```` ```prompt ```` fences, `LayerCard`, `RichTable`, `Callout`, `Card`, `MindMap`, `Tabs`, and more. GFM tables, `RichTable`, and ```` ```table ```` share one column-width solver with four narrow-container tiers, alongside global Toast (`addToast` with explicit `color`), row-first equal-gap `CardGrid`, and clean plain-text degradation in `/raw`, `llms.txt`, and MCP corpora.
- **High-performance & legacy browser compatibility**: zero-JS native MathML math with bundled `Latin Modern Math` WOFF2, tiered CDN cache headers (`_headers`), built-in `perf.*` switches (`prosePatch`, `contentVisibility`, zero-reflow `BlockToc` with `tocCompact`, and optional `sidebarLazy` lazy hydration of collapsed sidebar groups); a single-rAF reading-progress ring sits on the header TOC pill and the rail title row (ring only on phones, ring plus percent on tablets and desktop); opt-in `build.*` hooks (parallel OG cards, externalized `dataStore`, SVGO optimization). `compat.*` emits `color-mix()` and `dvh`/`svh`/`lvh` viewport fallbacks by default, with opt-in `legacyBrowsers` (flattened `@layer` CSS and polyfills), `mathmlFallback`, and `browserNotice` upgrade dialogs.
- **SEO, GEO, optional SSR `/mcp` & single-shot analytics footer**: default-on structured OG, JSON-LD, `/robots.txt`, and `/rss.xml`; opt-in `/raw/*.md`, Ask AI split menus, `llms.txt` suites, and MCP corpora, plus an optional `geo.mcp.serve` SSR `/mcp` Streamable HTTP endpoint backed by `/raw` bodies on `output: "server" | "hybrid"` sites (requires optional peer `@modelcontextprotocol/server`). A 2×2 footer provides single-shot Umami counters (zero background polling), hybrid related recommendations, and 404 URL prediction.

## Repository layout

```text
.
├── AGENTS.md                        # Collaboration, typography, and code rules (Chinese)
├── docs/                            # Documentation (Chinese source + English mirror)
│   ├── i18n/                        # Pairing contract, translation rules, terminology
│   ├── user/                        # Install, configuration, usage
│   ├── develop/                     # Repository map, build and verification
│   ├── reference/                   # Options and CSS tokens
│   └── subsystems/                  # Subsystem index and contracts
├── packages/starlight-theme-folio/  # Theme package source and public exports
├── scripts/                         # Documentation/content gates and MindMap CLI
├── src/                             # Demo app: content, components, config
│   ├── content/docs/                # Bilingual task-oriented docs (en root + zh/)
│   ├── components/                  # DemoHome and demo-only overrides
│   └── config/                      # Category tree mirroring the sidebar
├── THIRD-PARTY-LICENSES.md          # Third-party asset license inventory
└── .github/workflows/               # CI, release, and Starlight latest matrix
```

This branch is the demo app: `astro.config.mjs`, `src/**`, and `public/**` consume `packages/starlight-theme-folio/` directly; site docs live in `src/content/docs/` (en root + `zh/` mirror), organized by task.

## Demo docs map

- Getting started: `/getting-started/` (introduction, installation, quickstart, configuration recipes, and the split options reference)
- Writing: `/writing/` (Markdown, code blocks, math, tables, callouts and answers, MindMap)
- Reading: `/reading/` (themes, fonts, reader settings and TOC, print and watermarks)
- Site features: `/features/` (navigation and categories, search, archives and tags, i18n, analytics, SEO/GEO)
- AI and MCP: `/ai/` (connect an agent, self-host `/mcp`)
- Component reference: `/components/` (one page per export of the 37; child components documented inside parent pages)
- Reference and resources: `/reference/` (front matter, design tokens), `/changelog/`, `/about/`

## Local verification

```bash
bun install
bun run check
bun run lint
bun run format:check
bun run check:docs
```

`check:docs` runs six gates: bilingual pairing (`check:i18n`), Chinese typography (`check:cjk`), answer leaks (`check:answers`), icon registry (`check:icons`), zero native `<select>` (`check:select`), and front-matter description hygiene (`check:desc`).

## Documentation

- First contact: [`docs/user/index.en.md`](docs/user/index.en.md)
- Changing code: [`docs/develop/index.en.md`](docs/develop/index.en.md)
- Looking up options: [`docs/reference/options.en.md`](docs/reference/options.en.md)
- Changing one surface: [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md)
- Writing docs: [`docs/i18n/README.en.md`](docs/i18n/README.en.md)
- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md)

## License

MIT. Third-party assets (Maple Mono and Latin Modern Math fonts, Lucide and LobeHub icons, Shiki and fflate, components derived from Starlight) are listed in `THIRD-PARTY-LICENSES.md`.
