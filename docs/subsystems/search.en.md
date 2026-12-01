# Search

> Status: finalized. `search: 'page'` injects the standalone search page; `native` falls back to Starlight's built-in search.

English | [中文](search.md)

## Page

- A standalone `/search` route that queries the Pagefind 1.6 index directly, without the default UI package.
- The header entry and the page ship together; shipping the button alone yields a 404.
- The page itself sets `pagefind: false` and stays out of its own index.

## DOM contract

```text
#folio-search-root
├── form.folio-search-form
│   ├── input.folio-search-input
│   └── button.folio-search-clear
└── .folio-search-layout
    ├── #folio-search-filters
    └── .folio-search-main
        ├── #folio-search-status[aria-live="polite"]
        ├── ol#folio-search-results
        ├── #folio-search-empty
        └── button#folio-search-more
```

Result items are `li.folio-search-result` containing a title link and an excerpt; the excerpt highlight is Pagefind's escaped `<mark>` and is inserted as-is.

## Query and state

- Input debounces at 220ms; submitting searches immediately; `Esc` clears and re-searches; the clear button follows the same path.
- Every search increments a token; when a response returns with a stale token it is dropped, so fast typing never shows old results.
- Pagination is 10 per page; "load more" appends the current slice and hides once everything is shown.
- A non-empty query writes `?q=` and stores the current location in `sessionStorage['folio-search-back']`; the header entry prefers that result.
- Zero results show the empty state; an index failure shows "search is temporarily unavailable".

## Category filters

- Read `filters()` once at init to get groups and counts; hide the whole filter panel when there are none.
- Chips support multi-select and keep `aria-pressed` in sync; selected values pass to `search` grouped by facet.
- Narrow screens fold filters into `<details>`; wide screens use a sticky left column.
- The collapsed state must hide the filter container explicitly, so component styles cannot beat the native `details` behaviour.

## Styling

- Generated nodes carry no scoped attribute, so styles must be `is:global` and every class starts with `folio-search-`.
- The entry button uses the header control-height variable; result cards take radius and borders from design tokens.

## Acceptance

- Type ten times in a row quickly; the final results match the last input.
- Prefill via `?q=`, clearing with `Esc`, and returning from the header entry all work.
- Filters fold on narrow screens and stick on wide screens; filters and pagination are keyboard-operable.
