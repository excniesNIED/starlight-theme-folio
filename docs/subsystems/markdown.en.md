# Markdown extensions

> Status: finalized. Seven toggleable content plugins plus image attributes, CelestPlume callouts, and two official Expressive Code plugins.

English | [中文](markdown.md)

## Responsibilities

- **File includes (`includes`)**: resolve `<!-- @include: ./path/to/file.ts{10-25} -->` and `#region name` named regions at build time into inline content or fenced code blocks.
- **8-color highlighters (`marker`)**: transform `==highlighted==` and `==highlighted=={.yellow|.orange|.blue|.cyan|.green|.purple|.red|.accent}` plus semantic aliases (`info` → `blue`, `tip` → `green`, `note` → `purple`, `caution`/`warn` → `orange`, `danger` → `red`; bare syntax defaults to `orange`) into `<mark class="folio-mark folio-mark--*">` with `box-decoration-break: clone` and paper-safe print colors.
- **Abbreviations (`abbreviations`)**: parse `*[SSR]: Server-Side Rendering` definitions and wrap matching prose terms in `<abbr title="...">` (skipping code and links).
- **Image zoom (`imageZoom`)**: annotate prose images for click-to-zoom without breaking flex layout, paired with a lightweight client lightbox supporting `Escape` dismissal.
- **Smart table layout (`tableLayout`)**: `rehype-table-layout` wraps Markdown tables in `.folio-table-wrap`, computes fit/fixed/dense/wrap classes (`.folio-table--fit`, `.folio-table--fixed`, `.folio-table--dense`, `.folio-th--wrap`), and inserts `<wbr>` punctuation break hints synced with ReaderPrefs' 3-state table display mode (`wrap` / `full` / `scroll`).
- **Large-document and math helpers**: `rehype-image-attrs` injects `decoding="async"` and `loading="lazy"` from the second image onward; `rehype-figure-math` renders `$...$` inside `<figcaption>` and `<svg><text>`; `remark-mermaid` transforms Mermaid code fences.
- **CelestPlume callouts & Expressive Code plugins**: share `styles/callout.css` across screen and print for clean left-accented Starlight asides, and wire official `@expressive-code/plugin-line-numbers` and `@expressive-code/plugin-collapsible-sections`.

## Public contract

```ts
folio({
  markdown: {
    includes: true,
    marker: true,
    abbreviations: true,
    imageZoom: true,
    figureMath: true,
    mermaid: true,
    tableLayout: true,
  },
});
```

- Every plugin can be individually disabled via `markdown`; plugins are appended to the site's existing `markdown.remarkPlugins` and `rehypePlugins` without replacing user plugins.
- `remark-includes` restricts resolved paths to within the project root and rejects directory traversal outside the workspace.
- All extension plugins are clean-room MIT implementations with zero unlicensed vendored code.

## Dependencies

- `remark-directive`, `hast-util-from-html`, `hast-util-to-html`, `katex`, `rehype-katex`, `remark-math`, and `mermaid`.
- `@expressive-code/plugin-line-numbers` and `@expressive-code/plugin-collapsible-sections`.

## Failure modes

- **Missing or out-of-root `@include` target**: throws at build time with both source and target paths instead of emitting silent blanks.
- **`==` inside code or math**: `remark-marker` must skip fenced code, inline code, and math nodes.
- **KaTeX & table pipeline ordering**: both `rehype-figure-math` and `rehype-table-layout` must run before `rehype-katex`, or converted `<figcaption>` math spans will not be rendered and table width estimates will be skewed by expanded KaTeX DOM.

## Verification

- Demo pages `/examples/markdown` and `/examples/math` exercise whole-file, line-range, and `#region` includes, all 8 highlighter colors, CelestPlume callouts, 3-state smart tables, abbreviations, click-to-zoom images, and figure math.
- Disabling any single switch leaves its syntax untouched while keeping the remaining plugins active.
