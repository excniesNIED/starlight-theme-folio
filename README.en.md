# Starlight Folio

> Paper-and-ink long-form reading meets a high-performance Starlight docs framework: four palettes, unicode-isolated 6 CJK + 3 Latin fonts, Pagefind 1.6 search, white-paper print, SEO/GEO, and 22 zero-framework MDX components.

English | [中文](README.md)

**Status: extracted and publish-ready (release on hold).** The standalone theme package lives under `packages/starlight-theme-folio/`; npm publishing, demo deployment, and the upstream Starlight PR remain on hold (see [`CONTRIBUTING.md`](CONTRIBUTING.md)). Subsystem contracts live in [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md).

## What it includes

- **Four paper-and-ink schemes + system**: gray, green, cream, and dark low-glare palettes driven by a custom `ThemeSelect` dropdown with shared active indicators and View Transition sweeps.
- **Reader settings & isolated font switching**: persisted width, column visibility, 3-state table display mode, font size, and block gap; 6 CJK (`hei`, `song`, `wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) and 3 Latin (`mono`, `sans`, `serif`) choices isolated by strict `unicode-range`, defaulting to Heiti + Monospace with zero initial external font requests and on-demand sliced CJK WebFonts.
- **Multi-level categories & Pagefind 1.6 search**: up to 3-level category trees with build-time uncategorized guards, paired with a dedicated locale-isolated `/search` page supporting hierarchical OR filters.
- **Answer folding & white-paper print**: the `<details data-answer>` contract, header 3-state toggle, end-of-page summary tables, and a standalone `/print/...` shell that matches the theme on screen, prints black on white, eagerly loads images before PDF export, and offers 3-tier print image sizing.
- **Component kit & Markdown extensions**: 22 zero-framework MDX components (Tabs, Steps, FileTree, SelectDropdown, CardGrid, Timeline, McpExample, EncryptedContent, and more) alongside include, 8-color highlighters, CelestPlume callouts, smart table layout, touch-accessible abbreviations, image zoom, figure math, and Mermaid plugins.
- **Large-document engineering**: built-in `perf.*` switches (`prosePatch`, `contentVisibility`, 0-JS MathML KaTeX with bundled Latin Modern Math, zero-reflow TOC) and opt-in `build.*` hooks (parallel OG cards, externalized `dataStore`, SVGO optimization).
- **SEO, GEO, and MCP corpora**: default-on structured OG, JSON-LD, `/robots.txt`, and `/rss.xml`, plus opt-in `/raw/*.md`, Ask AI split menus, `llms.txt` suites, and MCP corpora backed by a 12-platform self-hosting guide.
- **Bilingual chrome & configurable footer**: bundled `en` / `zh-CN` dictionaries, an icon-only custom `LanguageSelect` dropdown, unified 404 locale sync with URL prediction and subcategory grids, and a 2×2 footer with deferred Umami analytics and height-paired 2-column related recommendations.

## Repository layout

```text
.
├── AGENTS.md                        # Collaboration and code rules (Chinese)
├── docs/                            # Documentation (Chinese source + English mirror)
│   ├── i18n/                        # Pairing contract, translation rules, terminology
│   ├── user/                        # Install, configuration, usage
│   ├── develop/                     # Repository map, build and verification
│   ├── reference/                   # Options and CSS tokens
│   └── subsystems/                  # Subsystem index and contracts
├── packages/starlight-theme-folio/  # Theme package source and public exports
├── scripts/                         # Documentation and content gates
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

`check:docs` runs the three gates: bilingual pairing, Chinese typography, and answer leaks.

## Documentation

- First contact: [`docs/user/index.en.md`](docs/user/index.en.md)
- Changing code: [`docs/develop/index.en.md`](docs/develop/index.en.md)
- Looking up options: [`docs/reference/options.en.md`](docs/reference/options.en.md)
- Changing one surface: [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md)
- Writing docs: [`docs/i18n/README.en.md`](docs/i18n/README.en.md)
- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md)

## License

MIT. Third-party assets (Maple Mono, Latin Modern Math, icons, components taken from Starlight) are listed in `THIRD-PARTY-LICENSES.md`.
