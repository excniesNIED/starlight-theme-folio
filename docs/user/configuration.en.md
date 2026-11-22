# Configuration

> Every option and default lives in [`../reference/options.en.md`](../reference/options.en.md).

English | [中文](configuration.md)

## Minimal config

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio({})],
    }),
  ],
});
```

## Option groups

| Group | Key options | Purpose |
| --- | --- | --- |
| Appearance | `accents` | The four schemes: gray / green / cream / dark |
| Reader settings | `prefs` | Width, columns, font size, paragraph spacing |
| Answer folding | `answers` | `data-answer` styling and the three-state toolbar toggle |
| Print | `print` | Injects the `/print/...` route |
| Search | `search` | `page` (default) / `modal` / `native` |
| Navigation | `nav` | Header entries; falls back to the Starlight sidebar |
| Language | `langPref` | Redirect only when the user has chosen a language |
| Markdown | `markdown` | include / highlight / abbreviations / image zoom |
| Build enhancements | `build` | OG, prose CSS patch, SVG optimisation |

## Multilingual

```ts
starlight({
  defaultLocale: "root",
  locales: {
    root: { label: "English", lang: "en" },
    zh: { label: "简体中文", lang: "zh-CN" },
  },
  plugins: [folio({ langPref: true })],
});
```

The theme ships en / zh-CN copy; content mirroring and sidebar `translations` belong to the site.

## Fonts

Chinese and Western fonts are chosen separately from the "Fonts" group of the palette panel; the default is `{ cjk: 'song', latin: 'serif' }`. Bundled faces must be woff2:

```ts
folio({
  fonts: {
    default: { cjk: "song", latin: "serif" },
    cjk: [{ id: "zhi-song", label: "霞鹜新致宋", stack: "'Folio ZhiSong', 'Songti SC', serif", woff2: "assets/fonts/zhi-song.woff2" }],
    latin: [{ id: "mono", label: "等宽", stack: "'Folio Maple Mono', ui-monospace, monospace", woff2: "assets/fonts/maple-mono.woff2" }],
  },
});
```

- Drop the `woff2` field to use a system stack only, with zero extra bytes.
- Code and kbd always use the mono stack and ignore the Western choice.
- Every `woff2` path must end in `.woff2`, otherwise startup fails.

## Build enhancements

All three switches are off by default; enable what you need:

```ts
folio({
  build: {
    og: { outDir: "dist/og", scale: 0.75, concurrency: 8 },
    prosePerfPatch: true,
    optimizeSvg: true,
  },
});
```

## Routes and conflicts

`/search` and `/print/...` are injected routes. If the site already owns the same route the build fails instead of overwriting; rename or disable the switch first.
