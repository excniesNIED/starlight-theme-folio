# starlight-theme-folio

A paper-and-ink reading theme for [Starlight](https://starlight.astro.build/): four accent schemes (`gray`, `green`, `cream`, `dark`) plus `system`, a reader-settings panel, independent CJK/Latin WOFF2 font switching, dedicated Pagefind `/search`, multi-level categories, optional `<details data-answer>` folding, standalone `/print/...` export, Markdown extensions, and 20 MDX Kit components.

## Quick start

```bash
bun add starlight-theme-folio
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

Extend Starlight's content schema to preserve Folio front matter fields (`tocCompact`, `printable`, `cover`, `foldQuestionHeadings`, `contentPassword`):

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

## Subpaths

- `starlight-theme-folio` — Starlight plugin default export
- `starlight-theme-folio/schema` — `folioSchema` front matter extension
- `starlight-theme-folio/kit` — all 20 MDX components
- `starlight-theme-folio/answers` & `starlight-theme-folio/answers.css` — collapsible answers and end-of-page appendix
- `starlight-theme-folio/print` & `starlight-theme-folio/print.css` — standalone print shell
- `starlight-theme-folio/categories` — multi-level category tree and sidebar builder
- `starlight-theme-folio/build` — prose selector patch, data-store externalizer, SVG optimizer, OG generator

## License

MIT. Third-party asset notices are listed in `THIRD-PARTY-LICENSES.md`.
