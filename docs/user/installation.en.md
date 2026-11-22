# Installation

English | [中文](installation.md)

## Prerequisites

- Astro 7.x and `@astrojs/starlight` 0.43.x or newer (below `<1`).
- Node 22 or newer; Bun or npm both work.
- Set `scopedStyleStrategy: "where"` explicitly in `astro.config` so theme stylesheet specificity aligns with Starlight 0.43.

## Install

The package is not published yet. Until release, install from this repository or via workspace to verify:

```bash
bun add ./packages/starlight-theme-folio
```

After release, switch to:

```bash
bun add starlight-theme-folio
```

## Content collection

Starlight needs the docs collection. Create or update `src/content.config.ts`:

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
};
```

## Wire the theme and the schema extension

Fields such as `tocCompact`, `printable`, `copyable`, `cover`, `foldQuestionHeadings`, and `contentPassword` come from the theme's `./schema`. Without it those fields are stripped silently:

```ts
import { folioSchema } from "starlight-theme-folio/schema";

schema: docsSchema({ extend: folioSchema }),
```

## Subpath overview

| Entrypoint | Purpose |
| --- | --- |
| `starlight-theme-folio` | Default Starlight plugin export |
| `starlight-theme-folio/schema` | Front matter schema extension `folioSchema` |
| `starlight-theme-folio/kit` | Barrel export for all 20 MDX components |
| `starlight-theme-folio/answers` | Answer folding and appendix helpers |
| `starlight-theme-folio/print` | Print route and conflict-check helpers |
| `starlight-theme-folio/categories` | Multi-level category tree and sidebar builder |
| `starlight-theme-folio/build` | Build enhancements and prose selector patch |

## Verify locally

Build once after installing. The print, search, and category entries are injected routes, so a passing build also proves there is no route conflict:

```bash
bunx astro build
```

## Troubleshooting

- **TOC compaction or print does nothing**: `docsSchema` is not extended with `folioSchema`.
- **No language switcher**: the site does not declare multiple locales; the theme reuses Starlight's built-in `LanguageSelect`.
- **Unexpected CSS specificity**: `scopedStyleStrategy: "where"` is missing from `astro.config`.
- **Peer conflict**: raise `@astrojs/starlight` to 0.43 or newer, or downgrade the theme.
