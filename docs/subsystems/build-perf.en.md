# Build enhancements and large-document performance

> Status: finalized. Covers `perf.*` runtime and CSS optimizations alongside optional `build.*` hooks (`starlight-theme-folio/build`).

English | [中文](build-perf.md)

## Responsibilities

- **Prose selector patch (`perf.prosePatch`)**: replace three near-`O(n²)` Starlight prose selectors with equivalent tag-based selectors while preserving `:not(:where(.not-content *))` isolation; defaults to `"warn"` and only rewrites CSS when set to `"apply"`.
- **Off-screen rendering (`perf.contentVisibility`)**: apply `content-visibility: auto` to display math, tables, blockquotes, code blocks, answers, and top-level lists under `@media screen` only, explicitly disabled under `@media print`.
- **DOM and asset trimming**: default `perf.headingLinks: false` avoids thousands of anchor SVGs; `perf.katexOutput: "mathml"` (default) emits native browser MathML paired with the bundled `Latin Modern Math` WOFF2 font and lightweight `styles/mathml.css`—eliminating `katex.min.css` and KaTeX font downloads—while excluding `.katex-mathml` and `math annotation` from Pagefind (set `"html"` or `"htmlAndMathml"` to restore classic KaTeX HTML output); `perf.imageAttrs: true` injects `decoding="async"` and `loading="lazy"` from the second image onward; all icons use external `?url` assets.
- **Externalized data store (`build.dataStore`)**: bypass Vite re-bundling of huge chunked `.astro/data-store` artifacts during production builds to reduce peak RSS. When paired with a custom Content Loader, prefer enabling `deferRender` only during `astro dev` / `astro check` and keeping eager builds in production so `.astro/data-store` is reused cleanly.
- **Inline SVG optimization (`build.optimizeSvg`)**: run SVGO block by block on prose `<svg>` elements in `astro:build:done`, keeping `cleanupIds: false` and `removeDesc: false`, and skipping `<script>`, `<style>`, KaTeX, and `data-svg-keep`.
- **Parallel OG card rendering (`build.og`)**: render 900×473 progressive JPEG share cards via `worker_threads` during `astro:build:done`.

## Public contract

```ts
folio({
  perf: {
    prosePatch: "warn",
    contentVisibility: true,
    headingLinks: false,
    katexOutput: "mathml",
    imageAttrs: true,
  },
  build: {
    dataStore: "auto",
    optimizeSvg: false,
    og: false,
  },
});
```

- Completely decoupled from site content with no hardcoded article counts or thresholds; every toggle can be disabled independently.
- Optional heavy dependencies (`satori`, `sharp`, `@resvg/resvg-js`, `svgo`) are declared as optional peers; if absent, hooks log an actionable warning and skip cleanly without breaking builds.

## Prefetch strategy and lazy sidebar

- **Astro prefetch strategy (`perf.prefetchStrategy`)**: accepts `'tap' | 'hover' | 'viewport'`, defaulting to `undefined`. When unset, `index.ts` never touches the host `prefetch` config. When set, `astro:config:setup` writes `prefetch.defaultStrategy` via `updateConfig` (preserving other fields on an object `config.prefetch`). It only controls link prefetch timing and is orthogonal to Folio's shared-element `transition:name` transitions, which remain enabled.
- **Externalized and lazy-hydrated sidebar (`perf.sidebarLazy`)**: defaults to `false`. When enabled, the theme adds `styles/sidebar-lazy.css` to `customCss` and injects the prerendered static JSON endpoint `/sidebar-data.json` (`routes/sidebar-data.json.ts`, `prerender = true`).
  - **Build-time behavior and artifact**: the endpoint resolves Starlight's internal `getSidebar` from its navigation module (loaded lazily via `import.meta.glob`, so pages with `sidebarLazy: false` never evaluate that extra module graph), serializes a compact JSON payload, and hashes the exact string with SHA-256 as its version (used for `?v=` cache busting and `ETag`). Responses carry `ETag: "<sha256>"` and `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`; matching `If-None-Match` headers return 304. If the host already defines `sidebar-data.json` in `src/pages/` (or `.ts` / `.js` / `.mjs`) or `public/`, route injection is skipped automatically.
  - **SSR pruning and zero-JS fallback**: `Sidebar.astro` uses `pruneSidebarForSSR` to render in full only branches containing the active page plus non-collapsed groups. Other collapsed groups become `lazy: true` placeholders with `sbPath` and `fallbackHref` / `categoryHref` fallback links, so visitors without JS (or on fetch failure) can still navigate to category pages.
  - **Client hydration and reliability**: expanding a `<details>` group fetches the JSON (6-second `AbortController` timeout), with idle-time warmup and pointer-hover / keyboard-focus warmup, plus inflight Promise deduplication per version key. Hydration verifies group labels, tries sibling-label fallback matching when index drift occurs, and safely leaves the SSR fallback links in place if labels still mismatch. It integrates with `<SidebarPersister>` scroll and open-state persistence and auto-hydrates groups restored as open. `fixMirrorCurrent` and link handling prevent internal mirror links (`data-folio-mirror`) from claiming `aria-current="page"`; only external links get `data-folio-external` and an external icon.
  - **Crawling and locale boundary**: the plugin-injected `/robots.txt` appends `Disallow: <base>/sidebar-data.json` when `sidebarLazy` is enabled so crawlers skip the data endpoint. Currently `/sidebar-data.json` exports only a single root/default-locale sidebar payload. On non-root locales, label mismatches during client hydration safely fall back to the SSR links (navigation still works; that group just skips JSON hydration). Initial HTML shrinks, at the build-time cost of one extra static JSON artifact and an on-demand fetch.

## Legacy browser CSS and layer flattening

Compatibility features are controlled by `compat.*` (`colorMixFallback` defaults to `true`; `legacyBrowsers` and `browserNotice` default to `false`; `mathmlFallback` defaults to the `legacyBrowsers` value):

- **`compat.colorMixFallback` (build-time Vite/PostCSS transform)**: when `colorMixFallback || legacyBrowsers` is true, `index.ts` mounts `createFolioCompatCssPlugin({ enabled: true, rootDir })` (`enforce: "pre"`, from `build/compat-vite.ts`). It pre-scans custom properties across Folio's `styles/` and `components/` directories plus Starlight's style directory, then runs `applyColorMixFallback` (`build/color-mix-fallback.ts`):
  - Computes static `rgba` fallbacks for `color-mix()` declarations and prepends fallback declarations; for colors referencing `var()`, it also emits `-r`, `-g`, `-b`, and `-a` channel companion variables and wraps `var()` values so computed-value invalidation cannot swallow the whole declaration, then appends an `@supports (color: color-mix(in srgb, red, red))` clone block restoring original `color-mix()` priority.
  - Prepends `vh` / `vw` fallbacks before `dvh` / `svh` / `lvh` / `dvw` declarations, skipping insertion when an equivalent fallback immediately precedes the rule.
  - Modern browsers render through `@supports` identically to before. Build cost is one PostCSS pass over CSS modules plus the source scan, with zero runtime JS cost. Separately, Mermaid theme colors use a pure-JS sRGB `mixColors` helper instead of `color-mix` probes, and Expressive Code tab and title borders use channel `rgba(var(--sl-color-fg-r), var(--sl-color-fg-g), var(--sl-color-fg-b), ...)` declarations.
- **`compat.legacyBrowsers` (CSS target lowering and layer-flattened artifact)**:
  - **Build targets**: adds Vite plugin `starlight-theme-folio:client-target`, which sets `build.target` to `["chrome86", "edge86", "firefox90", "safari14", "ios14"]` only for the `client` environment inside `configEnvironment`, and sets `vite.build.cssTarget` to the same list via `updateConfig`, avoiding media range syntax such as `(width >= ...)`.
  - **Extra artifacts `dist/folio-legacy-layers.css` and `dist/folio-legacy-86.css`**: `astro:build:done` calls `emitFolioLegacyLayersCss(finalDist, logger)`, scanning `dist/_astro/*.css` (ordered `middleware`, `ec.`, then the rest) and extracting all `@layer` block rules via PostCSS (ordered by `STARLIGHT_LAYER_ORDER`, omitting unlayered rules) into standalone `folio-legacy-layers.css`. It also collects unlayered Astro-scoped rules (`:where(.astro-*)`, `:where(.folio-sidebar-tree)`), appends them to the layered output, then uses `postcss-selector-parser` to downgrade simple `:where()`/`:is()` to plain classes or `:-webkit-any()`, split `:not(:-webkit-any(:lang(...)))`, and drop inexpressible `:has()` and complex negations, producing `folio-legacy-86.css` for Chrome 86–87. **Original modern CSS bundles are never rewritten or stripped of layers**, leaving modern browsers completely unaffected.
  - **Build cost and runtime loading**: the extra build cost is one additional PostCSS parse and selector-downgrade pass over CSS files containing `@layer` or `:where(`, emitting only the two standalone fallback files without rewriting original bundles. At runtime `Head.astro` injects the inline `legacyLayerInlineLoaderScript(baseUrl)` bootstrap: if `CSSLayerBlockRule` exists it returns immediately (0 extra requests on modern browsers). Otherwise it polyfills `Object.hasOwn`, `Array.prototype.at` / `findLast` / `findLastIndex`, and `String.prototype.at`; uses `CSS.supports("selector(:where(*))")` to pick a `<link>` to `<base>/folio-legacy-86.css` (no `:where()` support) or `<base>/folio-legacy-layers.css`, inserted before the first stylesheet so unlayered rules win (matching modern cascade order); sets `data-folio-legacy-ready` on `<html>` once the sheet loads; and flattens `@layer` and downgrades inline `:where(.astro-*)` scoping inside `<style>` tags into companion `<style data-folio-legacy-layer-copy>` copies via `MutationObserver` and `astro:after-swap`. `astro:before-swap` carries the `<link>` and ready marker into the new document. Inside the package, `lib/locale.ts` and `lib/font-loader.ts` also replace `Object.hasOwn` with safe `Object.prototype.hasOwnProperty.call`.
  - **No-script readable fallback `styles/legacy-readable.css`**: injected via `customCss` when `legacyBrowsers` is on. The `@supports not selector(:where(*))` block re-adds direct prose-child typography for Chrome 86–87 (which cannot express `:not(:where(.not-content *))`); under `@supports not (color: revert-layer)` and `html:not([data-folio-legacy-ready])` it degrades to a single-column document flow, hides JS-dependent interactive chrome (`.folio-tip`, `.actions-cluster`, `.folio-htoc`, `.folio-doc-cover`, etc.), and keeps native answer folds so the page stays readable before the fallback sheet loads or with scripts disabled.
  - **Progressive enhancement and search limits**: legacy layer flattening is progressive enhancement—`:has()` and `@container` are not polyfilled. Pagefind's WASM index may also be unsupported on very old engines such as Chrome 86; sites targeting those engines should test the search page themselves or provide a static fallback notice. Formula output stays on KaTeX `output: "mathml"` and never switches to `"html"`.

## Math and browser-notice runtime fallback costs

- **`compat.mathmlFallback` (defaults to `legacyBrowsers`)**: `MarkdownContent.astro` calls `initFolioMathFallback()` (`lib/kit/mathml-fallback.ts`). It checks three gates before doing anything: `perf.katexOutput === "mathml"`, `typeof MathMLElement === "undefined"`, and presence of `<math>` carrying a TeX `<annotation>` in prose or the print root. Modern browsers return immediately and download 0 bytes of KaTeX JS. Only matching legacy browsers dynamically `import("katex")` and inject `katex.min.css` once, replacing `<math>` with KaTeX HTML wrapped in a `.folio-math-fallback` container. Calls are serialized and re-run on `astro:after-swap`.
- **`compat.browserNotice`**: enabling it only adds `styles/browser-notice.css` to `customCss` and mounts `<BrowserNotice />` in `PageFrame.astro` (prerendering localized label strings and SVG icon `<template>`s, with the `<dialog>` built imperatively on demand). Detection (`lib/browser-detector.ts` UA parsing, `detectUaRisk` and `initFolioBrowserNotice` in `lib/browser-notice.ts`, and download suggestions from `lib/browser-downloads.ts`) runs entirely client-side, skipping `/print/` paths and iframes. Its impact on build output size is minimal and it has zero coupling to word-atlas assets. Persistent opt-out is stored under `localStorage` key `folio-ua-risk-ignored:<kind>`; very old browsers without `color-mix()` support see a CSS-only fallback badge under `@supports not (color: color-mix(...))` to open help.

## External Pagefind CLI recipe for low-memory CI

By default Folio **keeps Starlight's built-in Pagefind enabled** (unless the host explicitly sets `pagefind: false`, Folio merges `DEFAULT_PAGEFIND_EXCLUDES` into `pagefind.index.excludeSelectors`). On low-memory CI runners where Starlight's integrated Pagefind pass runs out of memory, a host site can turn Starlight's Pagefind off and run the external Pagefind CLI as a post-build step instead:

1. In the host's `astro.config.mjs`, set `pagefind: false` at the top level of `starlight({ ... })`. When Folio sees `config.pagefind === false`, it skips its built-in Pagefind config merge and does not turn Pagefind back on.
2. In the host's `package.json`, chain `astro build` and `pagefind --site dist` in `scripts.build` (with `pagefind` installed in the host's `devDependencies`):

```json
{
  "scripts": {
    "build": "astro build && pagefind --site dist --glob \"**/*.html\" --exclude-selectors \"[data-pagefind-ignore],.folio-related,.folio-tip,.folio-footer,.folio-toc,.folio-htoc,.folio-prefs,.folio-theme-select,.folio-lang-select,.answers-split,.katex-mathml,math annotation\""
  }
}
```

The `--exclude-selectors` list above matches Folio's `DEFAULT_PAGEFIND_EXCLUDES` (the 12 selectors in `index.ts`); `--glob "**/*.html"` overrides Pagefind's default `**/*.{html}`. Narrowing `--glob` to content directories (for example `"**/docs/**/*.html"`) further cuts indexing memory. This recipe belongs to the host's build scripts; Folio never switches Pagefind execution modes on the host's behalf.

## Dependencies

- Zero extra dependencies for `prosePatch` and `dataStore`.
- Optional peers: `svgo` (`build.optimizeSvg`), `satori`, `sharp`, and `@resvg/resvg-js` (`build.og`).
- `prosePatch` targets Starlight `0.43.x` `.sl-markdown-content` selectors, guarded by `peerDependencies: @astrojs/starlight >=0.43.0 <1`.
- The external Pagefind CLI recipe requires the host to install `pagefind` itself (matching the Pagefind 1.6 version used by Starlight).
- The compat CSS plugin uses the package's existing `postcss` dependency; `mathmlFallback` dynamically imports the package's existing `katex` dependency.

## Failure modes

- **Upstream Starlight CSS changes**: if `prosePatch` fails to match target selectors, it logs a warning and leaves CSS untouched without failing the build.
- **Sidebar JSON fetch failure or version drift**: non-2xx responses, the 6-second timeout abort, or label verification mismatches silently leave the SSR fallback links intact without throwing unhandled errors.
- **Missing optional peers**: enabling `build.og` or `build.optimizeSvg` without installing their peers catches dynamic import errors and prints install instructions.
- **Missing exclusions with the external Pagefind recipe**: turning off built-in Pagefind without passing `--exclude-selectors` (or `data-pagefind-ignore` attributes) to the CLI re-indexes footers, TOCs, and math annotations; keep the exclusion flag in the host script.

## Verification

- On a 1000+ heading benchmark document with `perf.prosePatch: "apply"`, median scroll frame time stays ≤ 60 ms with 0 px layout drift versus unpatched CSS.
- With all `build.*` switches left at defaults, builds have zero side effects and require no optional peers.
- Long-document PDF exports retain every block with no off-screen omissions.
- With `perf.sidebarLazy` enabled, `dist/sidebar-data.json` exists with `ETag` / 304 support and `robots.txt` exclusion, and collapsed groups remain navigable via fallback links with JS disabled.
- With `compat.legacyBrowsers` enabled, `dist/folio-legacy-layers.css` and `dist/folio-legacy-86.css` are emitted while original `_astro/*.css` hashes and contents stay unchanged; modern browsers make 0 requests for either fallback sheet.

## Recommended CDN cache headers

When deploying statically to Cloudflare Pages / Workers, Netlify, or EdgeOne, add tiered `Cache-Control` rules in `public/_headers` for hashed assets, derived GEO/search artifacts, and HTML routes (`stale-while-revalidate` keeps edge revalidation non-blocking). Note that `/sidebar-data.json` already ships `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` and `ETag` headers; if you declare or customize that endpoint, avoid stacking conflicting rules in `_headers`:

```text
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/pagefind/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms.txt
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms-full.txt
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/raw/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/rss.xml
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/sitemap*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/categories/*
  Cache-Control: public, max-age=300, stale-while-revalidate=86400

/print/*
  Cache-Control: public, max-age=300, stale-while-revalidate=86400

/
  Cache-Control: public, max-age=300, stale-while-revalidate=86400
```

> **Warning (Cloudflare `_headers` stacking)**: Cloudflare Pages and Workers **append** every matching rule instead of overriding earlier ones. Never place a catch-all `/*` `Cache-Control` rule above narrower paths such as `/_astro/*` or `/pagefind/*`, or responses will carry duplicate, conflicting `Cache-Control` headers—declare only explicit content prefixes (e.g. `/docs/*`, `/posts/*`) instead.
