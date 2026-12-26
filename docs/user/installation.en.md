# Installation

> Wire Starlight Folio into an Astro 7 and Starlight 0.43+ site in minutes, including package manager commands, plugin setup, and front matter schema extension.

English | [中文](installation.md)

## Prerequisites

- Astro 7.x and `@astrojs/starlight` 0.43.x or newer (below `<1`).
- Node 22.23.4 or newer, or Bun 1.2 or newer; works with `bun`, `pnpm`, and `npm`.
- Set `scopedStyleStrategy: "where"` explicitly in `astro.config.mjs` so theme stylesheet specificity aligns with Starlight 0.43.

## Install the package

<!-- folio-code-tabs -->

```bash title="bun"
bun add starlight-theme-folio
```

```bash title="pnpm"
pnpm add starlight-theme-folio
```

```bash title="npm"
npm install starlight-theme-folio
```

<!-- /folio-code-tabs -->

> **Local workspace note**: When testing directly inside this monorepo before npm publication, temporarily install with `bun add ./packages/starlight-theme-folio` and switch back to the published package name above after release.

## Minimal configuration

Register `folio()` inside `starlight({ plugins: [...] })` in `astro.config.mjs` and enable `scopedStyleStrategy: "where"`:

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [folio()],
    }),
  ],
});
```

See [`../reference/options.en.md`](../reference/options.en.md) for opt-in capabilities including printing, standalone search, multi-level categories, fonts, footer analytics, and SEO / GEO.

## Content collection and schema extension

Starlight requires the `docs` collection. Front matter fields such as `tocCompact`, `printable`, `copyable`, `cover`, `foldQuestionHeadings`, and `contentPassword` are provided by `starlight-theme-folio/schema`; without extending `docsSchema`, Astro silently strips them.

Create or update `src/content.config.ts`:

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

## Subpath overview

| Entrypoint | Purpose |
| --- | --- |
| `starlight-theme-folio` | Default Starlight plugin export and option types, plus global runtime helpers (`addToast`, `emitToast`, `initSmoothDetails`, `animateDetailsOpen`, `animateDetailsClose`, etc.) |
| `starlight-theme-folio/schema` | Front matter schema extension `folioSchema` |
| `starlight-theme-folio/kit` | Barrel export for all 37 MDX components (including `AudioPlayer`, `FileTree` / `FileTreeFolder` / `FileTreeFile`, `FuseButton`, `ButtonGroup`, `CopyPrompt`, `LayerCard`, `RichTable`, `Callout`, `Card`, `MindMap`, and `CardGrid`) |
| `starlight-theme-folio/lib/*` | Kit client runtime submodules (such as `initCardGrids` from `starlight-theme-folio/lib/kit/card-grid.ts`, `initFolioKitEnhancements` from `lib/kit/enhance-init.ts`, plus `lib/kit/audio-player.ts` and `lib/kit/fuse-button.ts`) |
| `starlight-theme-folio/answers` | Answer detection and end-of-page appendix helpers |
| `starlight-theme-folio/print` | Print route and route-conflict check helpers |
| `starlight-theme-folio/categories` | Multi-level category tree and sidebar builder |
| `starlight-theme-folio/locale` | Shared locale resolution helper for injected routes, search, and 404 |
| `starlight-theme-folio/i18n` | Bilingual UI label helpers `folioT` and `getFolioLabels` |
| `starlight-theme-folio/build` | Build helpers (OG cards, SVGO, `llms.txt`, MCP corpus, and prose perf patch) |

## Verify locally

Run type-checking and a production build after wiring the plugin. `/search`, `/print`, and `/categories` are added through `injectRoute`, so a clean build confirms there are no route collisions:

<!-- folio-code-tabs -->

```bash title="bun"
bunx astro check && bunx astro build
```

```bash title="pnpm"
pnpm exec astro check && pnpm exec astro build
```

```bash title="npm"
npx astro check && npx astro build
```

<!-- /folio-code-tabs -->

## Troubleshooting

- **TOC compaction or print toggle does nothing**: `docsSchema` is missing `{ extend: folioSchema }`.
- **No language switcher in the header**: the site only declares a single locale in `starlight({ locales })`.
- **Unexpected CSS specificity**: `scopedStyleStrategy: "where"` is missing from `astro.config.mjs`.
- **Peer dependency conflict**: upgrade `astro` to 7.x and `@astrojs/starlight` to 0.43 or newer.
