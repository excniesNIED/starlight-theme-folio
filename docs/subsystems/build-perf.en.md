# Build enhancements and large-document performance

> Status: finalized. Covers `perf.*` runtime and CSS optimizations alongside optional `build.*` hooks (`starlight-theme-folio/build`).

English | [中文](build-perf.md)

## Responsibilities

- **Prose selector patch (`perf.prosePatch`)**: replace three near-`O(n²)` Starlight prose selectors with equivalent tag-based selectors while preserving `:not(:where(.not-content *))` isolation; defaults to `"warn"` and only rewrites CSS when set to `"apply"`.
- **Off-screen rendering (`perf.contentVisibility`)**: apply `content-visibility: auto` to display math, tables, blockquotes, code blocks, answers, and top-level lists under `@media screen` only, explicitly disabled under `@media print`.
- **DOM and asset trimming**: default `perf.headingLinks: false` avoids thousands of anchor SVGs; `perf.katexOutput: "html"` drops duplicate MathML per formula; `perf.imageAttrs: true` injects `decoding="async"` and `loading="lazy"` from the second image onward; all icons use external `?url` assets.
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
    katexOutput: "html",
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

## Dependencies

- Zero extra dependencies for `prosePatch` and `dataStore`.
- Optional peers: `svgo` (`build.optimizeSvg`), `satori`, `sharp`, and `@resvg/resvg-js` (`build.og`).
- `prosePatch` targets Starlight `0.43.x` `.sl-markdown-content` selectors, guarded by `peerDependencies: @astrojs/starlight >=0.43.0 <1`.

## Failure modes

- **Upstream Starlight CSS changes**: if `prosePatch` fails to match target selectors, it logs a warning and leaves CSS untouched without failing the build.
- **SVGO stripping IDs or `<desc>`**: hardcodes `cleanupIds: false` and `removeDesc: false` and wraps each `<svg>` block in `try/catch` to keep `aria-labelledby` intact.
- **Missing optional peers**: enabling `build.og` or `build.optimizeSvg` without installing their peers catches dynamic import errors and prints install instructions.

## Verification

- On a 1000+ heading benchmark document with `perf.prosePatch: "apply"`, median scroll frame time stays ≤ 60 ms with 0 px layout drift versus unpatched CSS.
- With all `build.*` switches left at defaults, builds have zero side effects and require no optional peers.
- Long-document PDF exports retain every block with no off-screen omissions.
