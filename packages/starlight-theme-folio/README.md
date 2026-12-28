# starlight-theme-folio

Live demo: [folio.hxcn.dev](https://folio.hxcn.dev/) | Source and issues: [GitHub](https://github.com/excniesNIED/starlight-theme-folio)

A paper-and-ink long-form reading theme and high-performance documentation framework for [Starlight](https://starlight.astro.build/). Built for Astro 7 and Starlight 0.43+, Folio pairs calm editorial typography with large-document engineering: four paper-and-ink schemes (`gray`, `green`, `cream`, `dark`) plus `system`, 12 zero-JS Shiki code themes with a styled/plain split copy button, a reader-settings panel with unicode-isolated CJK/Latin font switching (12 CJK + 8 Latin) and 3-state table display, locale-isolated Pagefind 1.6 `/search`, multi-level `/categories`, opt-in `/archives` and `/tags`, optional `<details data-answer>` folding, white-paper `/print/...` export, unified configurable watermarks, a pure-SVG MindMap engine with `/mindmap` fullscreen workbench (`FullscreenShell`), 37 zero-framework MDX Kit components (including `AudioPlayer`, structured `FileTree` nodes, `FuseButton`, `CopyPrompt`, `LayerCard`, `RichTable`, `MindMap`, and arbitrary nesting), unified table column-width solver, global Toast and smooth folding, Markdown extensions (8-color highlighters, ```` ```table ```` and ```` ```prompt ```` DSLs, ```` ```mindmap ````, smart table layout, and 0-JS native MathML with bundled `Latin Modern Math`), built-in SEO & GEO (`llms.txt`, `/raw/*.md`, MCP corpus, optional SSR `/mcp` endpoint via `geo.mcp.serve`), opt-in build performance optimizations, and `compat.*` CSS `color-mix()`/`dvh` fallbacks (default on) plus optional legacy-browser, MathML, and browser-notice support.

## Quick start

```bash
npm install starlight-theme-folio
# or: pnpm add starlight-theme-folio / bun add starlight-theme-folio
```

```ts
// astro.config.mjs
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

Extend Starlight's content schema to preserve Folio front matter fields (`tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings`, `contentPassword`):

```ts
// src/content.config.ts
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

## Optional build peers

Folio keeps build-time enhancements as optional peer dependencies so the base theme installs light. Install the ones you enable in `folio({ ... })`:

- OG share images (`og` options): `npm install -D satori @resvg/resvg-js sharp`
- Post-build inline SVG optimization (`build.optimizeSvg`): `npm install -D svgo`
- SSR `/mcp` endpoint (`geo.mcp.serve`, requires an SSR adapter): `npm install @modelcontextprotocol/server`

## Subpaths

- `starlight-theme-folio` — Starlight plugin default export and shared helpers (including `addToast`/`emitToast`/`initGlobalToast`/`getToastEventName` and `initSmoothDetails`/`animateDetailsOpen`/`animateDetailsClose`)
- `starlight-theme-folio/schema` — `folioSchema` front matter extension
- `starlight-theme-folio/kit` — all 37 zero-framework MDX components (`AudioPlayer`, `FileTree`/`FileTreeFolder`/`FileTreeFile`, `FuseButton`, `ButtonGroup`, `CopyPrompt`, `LayerCard`, `RichTable`, `MindMap`, `Tabs`, `Steps`, etc.)
- `starlight-theme-folio/lib/*` — Kit runtime submodules (such as `starlight-theme-folio/lib/kit/card-grid.ts` `initCardGrids` and `lib/kit/enhance-init.ts` `initFolioKitEnhancements`, auto-initialized on content pages)
- `starlight-theme-folio/answers` & `starlight-theme-folio/answers.css` — collapsible answers and end-of-page appendix
- `starlight-theme-folio/print` & `starlight-theme-folio/print.css` — standalone white-paper print shell
- `starlight-theme-folio/categories` — multi-level category tree and sidebar builder
- `starlight-theme-folio/locale` — unified locale resolution and 404 chrome sync
- `starlight-theme-folio/i18n` — built-in label dictionaries for ten locales (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) and helpers
- `starlight-theme-folio/build` — prose selector patch, data-store externalizer, SVG optimizer, OG, `llms.txt`, and MCP corpus generators
- `starlight-theme-folio/components/FullscreenShell.astro` — standalone fullscreen workspace shell (used by `/mindmap` and custom fullscreen tools)

## License

MIT. Third-party asset notices are listed in `THIRD-PARTY-LICENSES.md`.
