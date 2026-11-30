# Starlight Folio

> Paper-and-ink reading meets a high-performance Starlight docs framework: four palettes, 12 zero-JS Shiki code themes, unicode-isolated 6 CJK + 3 Latin fonts, zero-JS native MathML math, a pure-SVG MindMap engine, unified configurable watermarks, Pagefind 1.6 search, white-paper print, SEO/GEO, and 30 zero-framework MDX components.

English | [中文](README.md)

**Status: extracted and publish-ready (release on hold).** The standalone theme package lives under `packages/starlight-theme-folio/`; npm publishing, demo deployment, and the upstream Starlight PR remain on hold (see [`CONTRIBUTING.md`](CONTRIBUTING.md)). Subsystem contracts live in [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md).

## What it includes

- **Four paper-and-ink schemes + 12 zero-JS Shiki code themes**: gray, green, cream, and dark low-glare palettes plus system tracking, driven by smooth site-wide popover motion and shared active rails in `ThemeSelect`; ships a palette-aligned `folio` default code theme plus 11 curated Shiki themes switched purely via CSS custom properties with zero client JS re-highlighting, paired with an Expressive Code split copy button (`styled` Word/RTF vs `plain`).
- **Reader settings & isolated font switching**: persisted content width, column visibility, 3-state table display mode, font size, line/block spacing, and code theme; 6 CJK (`hei`, `song`, `wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) and 3 Latin (`mono`, `sans`, `serif`) choices isolated by strict `unicode-range`, defaulting to Heiti + Monospace with zero initial external font requests, on-demand sliced CJK WebFonts, and zero native `<select>` elements site-wide.
- **Multi-level categories, archives, tags & Pagefind 1.6 search**: up to 3-level category trees with build-time uncategorized guards, opt-in `/archives` chronological timelines and `/tags` topic indexes, plus a dedicated locale-isolated `/search` page with hierarchical multi-select OR filters.
- **Answer folding, white-paper print & unified watermarks**: the `<details data-answer>` contract, header 3-state toggle, end-of-page summary tables, and a standalone `/print/...` shell that matches the active theme on screen, prints black on white with full-width tables, eagerly decodes images before PDF export, and supports 3-tier print image sizing; unified configurable watermarks (title, description, color, font, opacity, angle, tiling) shared across print, PDF, live MindMap viewports, and every MindMap export.
- **Pure-SVG MindMap engine & fullscreen workbench**: supports ```` ```mindmap ```` fences, `<MindMap />` embeds, and an opt-in `/mindmap` fullscreen workbench built on `FullscreenShell`, with 14 layouts, inline editing, search, drag-and-drop, math/code/image/nested-map nodes, multi-format import/export (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io), and preview-faithful SVG, PNG, transparent PNG, JPG, PDF, vector PDF, and offline interactive HTML exports with embedded fonts and unified watermarks.
- **30 zero-framework Kit components & Markdown extensions**: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `Tabs` (with `#hash` direct linking and container-reveal notifications), `Steps`, `FileTree`, `SelectDropdown`, `CardGrid`, `Timeline`, `McpExample`, `EncryptedContent`, and more with arbitrary container nesting, paired with `includes`, 8-color highlighters, ```` ```table ```` DSL, smart table layout, touch-accessible abbreviations, image zoom, figure math, and Mermaid plugins.
- **High-performance & large-document engineering**: zero-JS native MathML math with bundled `Latin Modern Math` WOFF2, tiered CDN cache headers (`_headers`), built-in `perf.*` switches (`prosePatch`, `contentVisibility`, zero-reflow `BlockToc` with `tocCompact`), and opt-in `build.*` hooks (parallel OG cards, externalized `dataStore`, SVGO optimization).
- **SEO, GEO, MCP & single-shot analytics footer**: default-on structured OG, JSON-LD, `/robots.txt`, and `/rss.xml`; opt-in `/raw/*.md`, Ask AI split menus, `llms.txt` suites, and MCP corpora with a 12-platform self-hosting guide; a 2×2 footer with single-shot on-entry Umami counters (total views and past-hour visitors with zero background polling), height-paired hybrid related recommendations, and 404 URL prediction.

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
├── THIRD-PARTY-LICENSES.md          # Third-party asset license inventory
└── .github/workflows/               # CI, release, and Starlight latest matrix
```

The interactive demo app (`astro.config.mjs`, `src/**`, `public/**`) lives on the `demo` branch and consumes `packages/starlight-theme-folio/` directly.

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
