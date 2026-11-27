# Print export

> Status: finalized. Disabled by default (`print: false`); when enabled, injects the standalone `/print/[...slug]` shell via `injectRoute`.

English | [中文](print.md)

## Responsibilities

- Generate standalone HTML print routes for documents with `printable: true` (excluding `draft` pages and pages declaring `contentPassword`).
- Keep screen preview synchronized with the active theme scheme and CJK/Latin font preferences, with a print-settings drawer for font size, block gap, columns, 3-tier image sizing (`compact` / `auto` / `full`), answer modes, and table pair counts.
- Enforce white paper and black ink under `@media print`, eagerly promote lazy images (`loading="eager"` / `decoding="sync"`) and await decoding (`waitForPrintImages`, 8s timeout + re-entrancy guard) before calling `window.print()` so PDFs never drop off-screen images; remove `content-visibility`, use `column-count: auto` in 1-col mode, render full-width `border-collapse` tables, split `break-after: avoid` and `break-inside: auto` pagination on headings/answers, share `callout.css` / `mathml.css`, hide Mermaid toolbars, and prevent duplicate counters on Steps.

## Public contract

- **Route and trigger**: enabling `print: true` injects `/print/[...slug]` and displays a print trigger in `PageTitle`; non-print pages never hijack `Ctrl+P`.
- **Route conflict check**: during setup, inspects `src/pages/print*` and throws immediately if a colliding route exists instead of shadowing silently.
- **Shared storage keys**: despite bypassing the Starlight page frame, the print shell reads the same `localStorage` keys: `folio-theme`, `folio-font-cjk`, `folio-font-latin`, `folio-reader-font`, `folio-reader-gap`, `folio-answers-default`, `folio-print-auto-mcq`, `folio-print-table-pairs`, and `folio-print-img-size` (also overridable via `?img=compact|auto|full`).
- **Bilingual labels**: because injected standalone routes run outside Starlight route locals, locale is derived from the route prefix to load matching `en` / `zh-CN` labels.
- **Self-contained styles**: `./print.css` defines its own `--sl-font-mono`, radii, typography, and card rules without assuming Starlight runtime styles.

## Dependencies

- `styles/print.css`, `routes/print.astro`, `print/index.ts`, `lib/fonts.ts`, `lib/reader-prefs.ts`, and `i18n/index.ts`.
- Consuming site must attach `folioSchema` in `content.config.ts` so `printable` is preserved.

## Failure modes

- **Missing `folioSchema`**: `printable: true` gets stripped and zero `/print/...` routes are emitted.
- **Missing off-screen blocks**: forgetting to force `content-visibility: visible` in `@media print` drops later sections from exported PDFs.
- **Protected content leakage**: `getStaticPaths` must always exclude entries with `contentPassword`.

## Verification

- With `print: true`, a page marked `printable: true` opens at `/print/...` with matching theme and selected CJK/Latin fonts on screen.
- Print preview renders white background with black text, complete long-document output, and well-aligned answer appendices and tables.
- Placing a conflicting file under `src/pages/print/` fails setup with a clear conflict error.
