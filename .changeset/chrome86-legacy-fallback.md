---
"starlight-theme-folio": minor
---

Extend `compat.legacyBrowsers` to Chrome 86–87 and no-script reading. Client and CSS build targets lower to `chrome86`/`edge86`; the build now emits a second `folio-legacy-86.css` that downgrades `:where()`/`:is()` scoping via `postcss-selector-parser` and splits nested `:not(:-webkit-any(:lang(...)))`. The inline loader picks the right sheet by `:where()` support, sets `data-folio-legacy-ready`, and carries the link across swaps. A new `legacy-readable.css` keeps a single-column readable flow with native answer folds when the fallback sheet is not ready or scripts are disabled.