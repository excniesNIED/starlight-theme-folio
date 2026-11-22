# Options

> Status column: `settled` means the contract is fixed and ships with the package; `planned` means not implemented yet. Actual availability follows the phases in [`../ROADMAP.en.md`](../ROADMAP.en.md).

English | [中文](options.md)

## Top level

| Option | Type | Default | Status | Purpose |
| --- | --- | --- | --- | --- |
| `accents` | `Array<'gray' \| 'green' \| 'cream' \| 'dark'>` | all four | settled | Entries visible in ThemeSelect |
| `prefs` | `boolean` | `true` | settled | Reader settings panel |
| `answers` | `boolean` | `false` | settled | Answer styling and the three-state toggle |
| `print` | `boolean` | `false` | settled | Injects `/print/...` |
| `search` | `'page' \| 'modal' \| 'native'` | `'page'` | settled | Standalone page / modal / native Starlight search |
| `categories` | `false \| { tree: CategoryNode[] }` | `false` | planned | Multi-level category pages and sidebar grouping |
| `fonts` | `object` | see below | planned | Chinese and Western font switching, woff2 only |
| `nav` | `Array<{ href: string; label: string }>` | `[]` | settled | Header entries; empty falls back to the sidebar |
| `langPref` | `boolean` | `false` | settled | Redirect by explicit user choice |
| `markdown` | `object` | all on | settled | Switches for the four Markdown plugins |
| `build` | `object` | all off | planned | Build enhancements, see below |
| `perf` | `object` | see below | planned | Large-document optimisations |

## Appearance

- `accents` only controls visible entries; it does not change colour values. `system` is always first.
- Colours come from `--folio-*` design tokens, see [`tokens.en.md`](tokens.en.md).

## Reader settings

With `prefs` on, the panel exposes content width, visible columns, font-size steps, and paragraph spacing; preferences persist in localStorage across pages.

## Answer folding

With `answers` on: `<details data-answer>` gains the shared outline and spacing, and the header shows a three-state toggle (collapsed / expanded / hidden). Content must follow that contract.

## Print

With `print` on, the print route is injected. The screen preview follows the theme; exported PDFs stay black on white. A site that already owns `/print` fails the build.

## Search

`search: 'page'` injects a standalone `/search` page (Pagefind, category multi-select, mobile folding). `'native'` falls back to Starlight's built-in search; `'modal'` keeps the dialog implementation but is not enabled by default.

## Navigation

With an empty `nav`, the header only shows the site title, search, and theme controls. A non-empty array renders in order and highlights by `href` prefix.

## Language

With `langPref: true`, a language the user has chosen redirects when the current path disagrees; without a choice nothing moves. Redirecting by IP or `Accept-Language` is forbidden.

## Fonts

The two groups are chosen independently and combine into the body stack; the default is `{ cjk: 'song', latin: 'serif' }`. The controls live in the "Fonts" group of the palette panel.

| Group | id | Source |
| --- | --- | --- |
| Chinese | `song` | System Song (`Songti SC` / `SimSun` / `Noto Serif CJK SC`) |
| Chinese | `zhi-song` | LXGW Neo ZhiSong woff2 with a Song fallback |
| Chinese | `hei` | System Hei (`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`) |
| Chinese | `maple-cn` | Maple CN woff2 with a Hei fallback |
| Chinese | `wen-kai` | LXGW WenKai woff2 with a Kai fallback |
| Western | `serif` | System serif (`Georgia` / `Times New Roman`) |
| Western | `sans` | System sans (`-apple-system` / `Segoe UI` / `Roboto`) |
| Western | `mono` | Maple Mono woff2 with `ui-monospace` |

```ts
folio({
  fonts: {
    default: { cjk: "song", latin: "serif" },
    cjk: [
      { id: "song", label: "宋体", stack: "'Songti SC', 'SimSun', serif" },
      { id: "zhi-song", label: "霞鹜新致宋", stack: "'Folio ZhiSong', 'Songti SC', serif", woff2: "assets/fonts/zhi-song.woff2" },
    ],
  },
});
```

- `woff2` must be a `.woff2` path or startup fails; omit it to use `stack` only.
- System stacks cost zero bytes; bundled faces download only when selected; preload the Latin mono face only.
- Code and kbd stay mono and ignore the Western choice.

## Markdown

| Key | Default | Purpose |
| --- | --- | --- |
| `includes` | `true` | `<!-- @include: file{10-25} -->` fragment inclusion |
| `marker` | `true` | `==highlight=={.variant}` with five variants |
| `abbreviations` | `true` | `*[SSR]: server-side rendering` becomes an `abbr` |
| `imageZoom` | `true` | Click-to-zoom for content images |

All four depend on `remark-directive`; turning one off does not pull in the others.

## Build enhancements

```ts
folio({
  build: {
    og: { outDir: "dist/og", scale: 0.75, concurrency: 8, fonts: [] },
    prosePerfPatch: false,
    dataStore: "auto",
    optimizeSvg: false,
  },
});
```

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `og` | `false \| object` | `false` | Parallel share-image rendering after build; `scale` defaults to `0.75` |
| `prosePerfPatch` | `boolean` | `false` | Replaces three Starlight prose selectors; a missing source only warns |
| `dataStore` | `'auto' \| 'externalize' \| 'off'` | `'auto'` | Strategy for the oversized data-store |
| `optimizeSvg` | `boolean` | `false` | Runs SVGO over inline content SVGs after build |

`og` needs `satori`, `sharp`, and `@resvg/resvg-js`; `optimizeSvg` needs `svgo`. Missing packages produce a readable error and skip that step without blocking the rest of the build.

## Large documents

| Key | Type | Default | Purpose |
| --- | --- | --- | --- |
| `prosePatch` | `'off' \| 'warn' \| 'apply'` | `'warn'` | Replace three Starlight prose selectors; only `apply` rewrites CSS |
| `contentVisibility` | `boolean` | `true` | `content-visibility` for off-screen blocks, screen only |
| `headingLinks` | `boolean` | `false` | Heading anchor SVGs |
| `katexOutput` | `'html' \| 'htmlAndMathml'` | `'html'` | Formula output layer |
| `imageAttrs` | `boolean` | `true` | Injects `decoding` and `loading` |

- No site data is read and no threshold is hardcoded; every key can be disabled on its own.
- A selector mismatch only warns and skips; it never blocks the build.
