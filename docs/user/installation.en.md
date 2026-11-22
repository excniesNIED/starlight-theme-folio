# Installation

English | [中文](installation.md)

## Prerequisites

- Astro 7.x and `@astrojs/starlight` 0.43.x or newer (below `<1`).
- Node 22 or newer; Bun or npm both work.

## Install

The package is not published yet. Until release, install from this repository to verify:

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

Fields such as `tocCompact`, `printable`, `copyable`, and `cover` come from the theme's `./schema`. Without it those fields are stripped silently:

```ts
import { folioSchema } from "starlight-theme-folio/schema";

schema: docsSchema({ extend: folioSchema }),
```

## Verify locally

Build once after installing. The print and search entries are injected routes, so a passing build also proves there is no route conflict:

```bash
bunx astro build
```

## Troubleshooting

- **TOC compaction does nothing**: `docsSchema` is not extended with `folioSchema`.
- **No language switcher**: the site does not declare multiple locales; the theme reuses Starlight's built-in `LanguageSelect`.
- **Peer conflict**: raise `@astrojs/starlight` to 0.43 or newer, or downgrade the theme.
