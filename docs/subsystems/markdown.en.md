# Markdown extensions

> Status: finalized. Ten toggleable content plugins plus image attributes, automatic card-grid grouping, CelestPlume callouts, 12 zero-JS Shiki code themes, and Expressive Code split-copy plugins.

English | [中文](markdown.md)

## Responsibilities

- **File includes (`includes`)**: resolve `<!-- @include: ./path/to/file.ts{10-25} -->` and `#region name` named regions at build time into inline content or fenced code blocks.
- **8-color highlighters (`marker`)**: transform `==highlighted==` and `==highlighted=={.yellow|.orange|.blue|.cyan|.green|.purple|.red|.accent}` plus semantic aliases (`info` → `blue`, `tip` → `green`, `note` → `purple`, `caution`/`warn` → `orange`, `danger` → `red`; bare syntax defaults to `orange`) into `<mark class="folio-mark folio-mark--*">` with `box-decoration-break: clone` and paper-safe print colors.
- **Abbreviations (`abbreviations`)**: parse `*[SSR]: Server-Side Rendering` definitions and wrap matching prose terms in `<abbr title="...">` (skipping code and links).
- **Image zoom (`imageZoom`)**: annotate prose images for click-to-zoom without breaking flex layout, paired with a lightweight client lightbox supporting `Escape` dismissal.
- **Smart table layout (`tableLayout`) & block-level table DSL (`richTable`)**: `rehype-table-layout` wraps prose Markdown tables in `.folio-table-box > .folio-table-wrap` and unifies `<RichTable>`, ````` ```table ````` fences, and native tables carrying `data-*` attributes into `.folio-table-box > .folio-rich-table-wrap > table.folio-rich-table`; all of them share the `lib/table-layout.ts` build-time width solver and four narrow-container tiers (see "Unified table column-width solver" below). `remark-table` compiles ````` ```table ````` fences into pure-HAST rich-content grid tables (working in both `.md` and `.mdx`) supporting nested code blocks, math, lists, and cell spans.
- **Prompt fences (`prompt`)**: `remark-prompt` compiles ```` ```prompt ```` fences into the exact card DOM of `<CopyPrompt>`, preserving verbatim plain text with a one-click copy button (see "Prompt fences" below).
- **MindMap fences (`mindmap`)**: `remark-mindmap` compiles ```` ```mindmap ```` fences into pure-HAST containers backed by in-memory assets served via Vite dev middleware or emitted into `outDir/mindmap-data/*.json` on build (zero `public/` pollution, works in `.md` and `.mdx`).
- **Large-document and math helpers**: `rehype-image-attrs` injects `decoding="async"` and `loading="lazy"` from the second image onward; `rehype-figure-math` renders `$...$` inside `<figcaption>` and `<svg><text>`; `rehype-mathml-align` runs right after `rehype-katex` (mounted when `perf.katexOutput` is not `"html"`), attaching short classes to `<mtable>` so `styles/mathml.css` restores the `columnalign`, `columnspacing`, and `rowspacing` attributes ignored by MathML Core (covering regular formulas, raw HTML nodes produced by `rehype-figure-math`, and table cell formulas); `remark-mermaid` transforms Mermaid code fences and re-renders inside hidden tabs on `folio:container-reveal`.
- **Automatic card-grid grouping (`rehype-card-grid`)**: always appended with no separate toggle; wraps consecutive `layout="half"` cards (`GitHubCard`, `BilibiliCard`, `LinkCard`, or any component with `.kit-card-layout.half`, including adjacent `mdxJsxTextElement` nodes inside one paragraph) in `<div class="folio-card-grid not-content">`. Its behavior is unchanged; explicit `<CardGrid flow="row">` row-first equalization is handled separately on the client by `initCardGrids`.
- **Callouts & code highlighting**: share `styles/callout.css` across screen, print, and `<Callout>`; wire a semantic Shiki theme with `styles/code-themes.css` for 12 zero-JS switchable code themes alongside `@expressive-code/plugin-line-numbers`, `@expressive-code/plugin-collapsible-sections`, and a styled/plain split copy button.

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
    mindmap: true,
    tableLayout: true,
    richTable: true,
    prompt: true,
  },
});
```

- Every plugin can be individually disabled via `markdown` (`markdown.prompt` also defaults to `true`); plugins are appended to the site's existing `markdown.remarkPlugins` and `rehypePlugins` without replacing user plugins. `remarkCodeTabs` and `rehypeCardGrid` are always mounted without individual toggles.
- `remark-includes` restricts resolved paths to within the project root and rejects directory traversal outside the workspace.
- All extension plugins are clean-room MIT implementations with zero unlicensed vendored code.

### Unified table column-width solver

GFM Markdown tables, native HTML/MDX `<table>` elements, `<RichTable>`, and ````` ```table ````` fences all share the pure-function solver in `lib/table-layout.ts` (`planTable`, `planHastRows`, `planTableHtml`, `planColStyles`, `planWrapStyle`, zero runtime imports).

- **Outer and inner structure**: every table is wrapped in an outer `.folio-table-box` (`container: folio-table / inline-size`, `min-width: 0`) around an inner `.folio-table-wrap` (plain GFM tables) or `.folio-rich-table-wrap` (`RichTable`, ````` ```table ````` fences, and native tables with enhanced `data-*` attributes), with `<table>` inside. The inner wrapper owns rounded borders and horizontal scrolling; the outer box only measures available column width.
- **Width variables and tier marker**: at build time the solver estimates visual text width (ASCII roughly `0.6em`, full-width CJK roughly `1.0em`) and writes per-`<col>` custom properties `--n` (natural text width in em), `--f` (minimum readable text width in em), and `--a`–`--d` (tier slopes, unitless), plus wrap-level totals `--tn` (sum of `--n`), `--tm` (sum of `--f` floors), and `--tc` (column count) on the inner wrap. `<table data-folio-t="...">` lists the narrow tier letters (`a`/`b`/`c`/`d`) that govern that table. Tables that already fit naturally omit `data-folio-t` and keep their wide layout. Desktop also retains compatibility classes (`.folio-table--fit` / `.folio-table--fixed` / `.folio-table--dense`) and punctuation `<wbr>` break hints.
- **Four narrow container tiers** (`@container folio-table` rules in `styles/tables.css`, thresholds in prose-font ems):
  - Tier `a`: `max-width: 20.49em` (horizontal cell padding budget `--folio-tpad: 0.8`).
  - Tier `b`: `min-width: 20.5em` and `max-width: 25.99em` (`--folio-tpad: 0.8`).
  - Tier `c`: `min-width: 26em` and `max-width: 32.99em` (`--folio-tpad: 0.92`).
  - Tier `d`: `min-width: 33em` and `max-width: 40.99em` (`--folio-tpad: 1`).

  Tables whose `data-folio-t` contains the active tier letter switch to `table-layout: fixed; width: 100%`. Each `<col>` width is computed as `clamp(min readable width, natural width - slope * (natural sum - container width + 3px), natural width)`, bounded from below by `min-width: var(--folio-tmin)` (sum of readable floors plus cell padding). Tighter cell `padding-inline`, normal cell wrapping, and `text-wrap: balance` apply inside these tiers. Because rules measure the container rather than the viewport, tables inside columns, sidebars, or collapsed panels respond accurately.

### Three-state table mode, explicit opt-outs, and print

The reader preference `html[data-folio-table]` takes `wrap` (absent or empty, fit and wrap), `full` (stretch to fill), or `scroll` (horizontal scroll), persisted under `folio-table-mode`:

- **`wrap` (default)**: narrow-container tiers are active (all narrow-tier selectors carry `:not([data-folio-table="scroll"])`), so narrow containers compress columns and wrap text. Outside `scroll` mode, inline `nowrap` styles inside `.folio-table-wrap` are also overridden to allow wrapping.
- **`full`**: narrow-container tiers remain active; outer box, inner wrap, and plain tables are forced to `width: 100%`, and when even minimum readable floors do not fit, narrow-tier rules shrink table font size via `clamp(10px, ..., max(11px, prose font size - 2px))`. Rich tables with `data-folio-layout-locked="1"` keep their locked layout on wide containers.
- **`scroll`**: every narrow-tier width override turns off via `:not([data-folio-table="scroll"])`. Tables return to `table-layout: auto; width: max-content; min-width: 100%; max-width: 50em` (`min-width: max(100%, 50em)` for `.folio-table--fixed`) with `white-space: nowrap` on header cells, while `.folio-table-wrap` / `.folio-rich-table-wrap` scroll horizontally (locked rich tables size `min-width` from natural total width).
- **Explicit `layout` / `cols` / `nowrap` opt-outs**: for `<RichTable>`, ````` ```table ````` fences, and `data-*` enhanced native tables, `layout="scroll"`, whole-table `nowrap`, or an author `cols` count that differs from the solved grid's column count makes `resolveRichNarrowPlan` return `null` (no `data-folio-t` emitted), opting out of narrow tiers entirely. Supplying any explicit `layout`, `cols`, or `nowrap` also marks the inner wrap with `data-folio-layout-locked="1"`, so global `full` / `scroll` modes never override its width or layout lock (when author `cols` matches the column count and layout is not `scroll`/`nowrap`, narrow tiers may still govern narrow containers).
- **Idempotent, no double wrapping**: `rehype-table-layout` does not descend into `.folio-table-box`, `.folio-table-wrap`, or `.folio-rich-table-wrap` subtrees (`.folio-prose-slot` explicitly re-opens prose context), skips native `<table>` elements that already carry classes (including `folio-rich-table`), and ignores raw HTML strings already containing `folio-table-box`, `folio-table-wrap`, or `folio-rich-table-wrap`. Tables inside `.not-content` isolation zones are not wrapped unless inside a `.folio-prose-slot`.
- **Print full-width, no shrink**: `@media print` forces `.folio-table-box` and its inner wrap to `container-type: normal !important`, `width: 100% !important`, `max-width: 100% !important`, `overflow: visible !important`, and `box-shadow: none !important`. Tables get `width: 100% !important; min-width: 0 !important`, and all `<col>` widths reset to `width: auto !important`, discarding narrow-tier overrides for full-width paper layout with natural wrapping.

### Prompt fences

`markdown.prompt` (default `true`) enables `remarkPrompt` from `lib/kit/remark-prompt.ts` (re-exported from `markdown/index.ts`):

- Fences with language tag `prompt` (case-insensitive) become the exact `<figure class="folio-copy-prompt folio-code not-content">` structure produced by `<CopyPrompt>`, including header icon, `label` text, and a `[data-folio-copy-prompt]` copy button. Output is pure mdast `data.hName` nodes with prompt text split on blank lines into `<p class="folio-copy-prompt-p">` elements inside `<div class="folio-copy-prompt-text">` and each paragraph emitted as a plain text node (Markdown syntax inside the fence is not parsed a second time), so it works in both `.md` and `.mdx` without `rehype-raw`.
- Fence meta accepts `label="..."` or `title="..."` (double-quoted, single-quoted, or bare) to set the header label, falling back to the plugin's default `label` (`"Prompt"`). Plugin options also accept a custom default `label` and copy-button accessible label `copyLabel` (default `"Copy prompt"`).
- Fence output always includes the copy button. Client-side plain-text copying and check-icon feedback are handled by the shared delegated listener in `lib/kit/code-copy.ts` (the component form `<CopyPrompt>` supports `copyable={false}` to hide the button; fences have no opt-out parameter).

````markdown
```prompt label="Translation prompt"
Translate the following Markdown into concise technical Chinese, preserving all code spans.
```
````

```table cols="20%, 40%, 40%" border="all"
@row header
@th Option
@th Default
@th Effect
@row
@cell `markdown.prompt`
@cell `true`
@cell Compiles prompt fences into CopyPrompt cards
```

## Dependencies

- `remark-directive`, `hast-util-from-html`, `hast-util-to-html`, `katex`, `rehype-katex`, `remark-math`, and `mermaid`.
- `@expressive-code/plugin-line-numbers` and `@expressive-code/plugin-collapsible-sections`.

## Failure modes

- **Missing or out-of-root `@include` target**: throws at build time with both source and target paths instead of emitting silent blanks.
- **`==` inside code or math**: `remark-marker` must skip fenced code, inline code, and math nodes.
- **KaTeX & table pipeline ordering**: both `rehype-figure-math` and `rehype-table-layout` must run before `rehype-katex`, or converted `<figcaption>` math spans will not be rendered and table width estimates will be skewed by expanded KaTeX DOM; `rehype-mathml-align` must run after `rehype-katex`, since it needs expanded `<mtable>` elements.
- **Debugging narrow-screen wrapping under `scroll` mode**: narrow-container column rules are intentionally disabled under `html[data-folio-table="scroll"]`. Switch to `wrap` or `full` and check for explicit `nowrap` or `layout="scroll"` opt-outs when expecting narrow-tier compression.

## Verification

- Demo pages `/examples/markdown` and `/examples/math` exercise whole-file, line-range, and `#region` includes, all 8 highlighter colors, CelestPlume callouts, 3-state smart tables, ```` ```prompt ```` fence copying, abbreviations, click-to-zoom images, and figure math.
- Disabling any single switch (including `markdown.prompt: false`) leaves its syntax untouched while keeping the remaining plugins active.
- Identical content written as GFM, `<RichTable>`, or a ````` ```table ````` fence produces the same outer `.folio-table-box` container and narrow-container width variables, and prints at full width with no shadow or horizontal scroll frame.
