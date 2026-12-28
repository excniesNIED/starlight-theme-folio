<p align="center">
  <img src="./readme/assets/cover.png" alt="Folio editorial cover illustration" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <strong>English</strong> | <a href="./readme/zh-CN.md">简体中文</a> | <a href="./readme/zh-TW.md">繁體中文</a> | <a href="./readme/fr.md">Français</a> | <a href="./readme/es.md">Español</a> | <a href="./readme/pt.md">Português</a> | <a href="./readme/ru.md">Русский</a> | <a href="./readme/de.md">Deutsch</a> | <a href="./readme/ja.md">日本語</a> | <a href="./readme/ko.md">한국어</a>
</p>

> A paper-and-ink reading theme and high-performance documentation framework for Astro Starlight. Four paper palettes, isolated CJK and Latin fonts, zero-JS math, white-paper print, a pure-SVG MindMap workbench, and 37 zero-framework MDX components.

A Folio site combines a ten-locale interface with Starlight's plugin model. Live demo: [folio.hxcn.dev](https://folio.hxcn.dev/) · Package source: [packages/starlight-theme-folio](packages/starlight-theme-folio/README.md).

## Features

- **Four paper palettes and 12 zero-JS code themes**: gray, green, cream, and dark schemes follow the system preference or a manual choice, with an interruptible 420ms theme sweep. Code highlighting ships 12 Shiki themes switched through CSS variables without re-rendering the page, plus a split copy button for plain text and styled Word/RTF output.
- **Isolated fonts, reader settings, and zero-JS math**: 12 CJK and 8 Latin font presets load by `unicode-range`, with system fallbacks for Japanese, Korean, and Traditional Chinese. Readers adjust columns, content width, font size, spacing, and 3-state tables; formulas compile to native MathML with a bundled math font and no client KaTeX script.
- **Category trees, search, archives, and tags**: up to three category levels with a build-time uncategorized-page guard, `categories.groups` multi-board grouping, and `links` shortcut entries. The standalone `/search` page runs on Pagefind 1.6 with locale-isolated indexes, recursive category filters, and stale-result protection; `/archives` and `/tags` are opt-in and locale-isolated.
- **Folded answers, white-paper print, and unified watermarks**: `<details data-answer>` blocks collapse by default and open from a header toggle, with an end-of-page summary table. The opt-in `/print/...` shell prints black on white with full-width tables and three image sizes, sharing one configurable watermark with MindMap previews and exports.
- **Pure-SVG MindMap engine**: 14 layouts render inline through ```` ```mindmap ```` fences or `<MindMap />`, and an opt-in `/mindmap` fullscreen workbench edits, imports, and exports JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF, and offline interactive HTML with embedded fonts and watermarks.
- **37 zero-framework Kit components**: `AudioPlayer`, `FileTree` with structured folder and file nodes, `FuseButton` with countdown undo, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout`, and more import directly in MDX and nest freely. GFM, `RichTable`, and the ```` ```table ```` DSL share one column-width solver, and every component degrades to plain Markdown in `/raw`, `llms.txt`, and MCP corpora.
- **Ten-locale interface**: bundled label dictionaries cover English, Simplified Chinese, Traditional Chinese, French, Spanish, Portuguese, Russian, German, Japanese, and Korean (223 keys per locale with matching placeholders). Component overrides, fullscreen shells, and routes such as `/search` and `/categories` read from the same tables.
- **SEO, GEO, MCP, and performance controls**: OG metadata, JSON-LD, `/robots.txt`, and `/rss.xml` are on by default; raw Markdown mirrors, the Ask AI split menu, `llms.txt` exports, and optional `/mcp` tooling are opt-in. `perf.*` and `compat.*` switches tune rendering cost and legacy browser fallbacks, and optional Umami counters fetch once on entry without polling.

## Quick start

Install the theme package from npm in a Starlight project:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Mount Folio inside Starlight's `plugins` array (Folio is a Starlight plugin, not a top-level Astro integration):

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio()],
    }),
  ],
});
```

Extend the docs collection schema so Folio front matter fields are preserved:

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

## Package exports

- `starlight-theme-folio` — Starlight plugin default export and shared runtime helpers.
- `starlight-theme-folio/schema` — `folioSchema` front matter extension for Starlight docs collections.
- `starlight-theme-folio/kit` — all 37 MDX components from one barrel export.
- `starlight-theme-folio/i18n` — the ten locale label tables plus `folioT` and `getFolioLabels` helpers.
- `starlight-theme-folio/categories` and `starlight-theme-folio/locale` — category tree and locale resolution helpers used by custom pages.
- `starlight-theme-folio/print` and `starlight-theme-folio/print.css` — standalone white-paper print shell exports.
- `starlight-theme-folio/build` — OG image, `llms.txt`, MCP corpus, SVG optimization, and CSS compatibility build helpers.

## Repository layout

```text
.
├── packages/starlight-theme-folio/  # Publishable theme package (plugin, Kit, routes, styles, i18n)
├── src/                             # Ten-locale demo site content, config, and components
├── readme/                          # Translated README files and shared cover artwork
├── docs/                            # Contributor docs (Chinese primary with English mirrors)
├── scripts/                         # Pairing, typography, icon, select, and description gates
├── tests/                           # Node test files for pure logic modules
└── .changeset/                      # Changesets release entries for the theme package
```

## Documentation and links

- Live demo site: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Installation guide: [docs/user/installation.en.md](docs/user/installation.en.md)
- Configuration guide: [docs/user/configuration.en.md](docs/user/configuration.en.md)
- Options reference: [docs/reference/options.en.md](docs/reference/options.en.md)
- CSS tokens: [docs/reference/tokens.en.md](docs/reference/tokens.en.md)
- Subsystem contracts: [docs/subsystems/index.en.md](docs/subsystems/index.en.md)
- MCP deployment guide: [docs/user/mcp-deployment.en.md](docs/user/mcp-deployment.en.md)
- Contributing and release workflow: [CONTRIBUTING.md](CONTRIBUTING.md)

## Status and release

- The theme package lives at `packages/starlight-theme-folio/` at version `0.1.0` and is prepared for its initial npm release.
- Releases run through Changesets (`.changeset/`) and `.github/workflows/release.yml` (manual `workflow_dispatch`). `main` is the source branch for theme releases; `demo` hosts the ten-locale demo site.
- Optional build peers (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) and the optional MCP server peer (`@modelcontextprotocol/server`) only need installing when you enable those features.

## License

Released under the [MIT license](LICENSE). Third-party asset notices and licenses are listed in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
