# Search

> Status: finalized. `search: 'page'` (the default) injects the standalone `/search` page; `native` falls back to Starlight's built-in search modal.

English | [中文](search.md)

## Page and header entry

- A standalone `/search` route (including non-root locale-prefixed variants) queries the Pagefind 1.6 index directly (`pagefind.js` via `createInstance({ basePath: bundlePath, noWorker: true })`) without the default UI package. If the module exports `createInstance`, a dedicated instance is created; otherwise the module's default instance is reused.
- `StarlightPage` front matter keeps `template: "splash"`, `pagefind: false`, and `description: labels["folio.search.description"]`; the root container `#folio-search-root` carries `data-pagefind-ignore`, so the search UI never enters its own index.
- A visible header `<header class="folio-search-header">` above the form renders `h1.folio-search-title` (`labels["folio.search.title"]`) and `p.folio-search-lead` (`labels["folio.search.lead"]`). `template: "splash"` only changes Starlight's outer layout and does not hide this page-owned heading.
- The root keeps `lang={localeCtx.lang}`, `dir={localeCtx.dir}`, and locale-keyed `transition:persist` (key `` `folio-search-${localeCtx.code}` ``) while passing `data-bundle-path` (`` `${baseUrl}/pagefind/` ``), `data-lang`, `data-category-label`, `data-category-tree`, and localized strings as data attributes.
- The header trigger (`components/Search.astro`) and `/search` route must ship together; shipping the button alone produces a 404. The entry `href` is built with `localizePath("/search", ...)` and prefers the matching search URL saved in `sessionStorage`.

## DOM contract

```text
#folio-search-root.folio-search-page.not-content
├── header.folio-search-header
│   ├── h1.folio-search-title
│   └── p.folio-search-lead
├── form#folio-search-form.folio-search-form[role="search"]
│   ├── label.sr-only[for="folio-search-input"]
│   ├── input#folio-search-input.folio-search-input[type="search"][name="q"]
│   └── button#folio-search-clear.folio-search-clear[type="button"][hidden]
└── .folio-search-layout
    ├── #folio-search-filter-panel.folio-search-filter-panel[hidden]
    │   └── details.folio-search-filter-details[open]
    │       ├── summary.folio-search-filter-summary
    │       └── #folio-search-filters.folio-search-filters
    └── .folio-search-main
        ├── #folio-search-active-filters.folio-search-active-filters[hidden]
        ├── p#folio-search-status.folio-search-status[role="status"][aria-live="polite"]
        ├── ol#folio-search-results.folio-search-results
        ├── p#folio-search-empty.folio-search-empty[hidden]
        └── button#folio-search-more.folio-search-more[type="button"][hidden]
```

Result items are `li.folio-search-result` wrapping a `.folio-search-result-card`:

- The primary hit is `<a class="folio-search-result-link">` with `.folio-search-result-title` (`escapeHtml`-escaped) and `p.folio-search-result-excerpt` (Pagefind's pre-escaped excerpt with `<mark>` highlights, inserted as-is).
- Up to `MAX_SUB_RESULTS = 3` subsection hits from `item.sub_results` — filtered to URLs whose trailing-slash-stripped form differs from the base result URL — render below the main link in `<ul class="folio-search-subresults">` as `.folio-search-subresult` items (escaped titles, pre-escaped Pagefind excerpts).
- Each batch appends slices to the end of the `<ol>`; a fresh search clears the list and resets `state.shown` to `0`.

## Query and state

- Input debounces for `DEBOUNCE_MS = 220` ms. Form `submit` cancels the debounce timer and searches immediately. Pressing `Esc` in the input or clicking the clear button empties the input, refocuses it, and re-searches immediately.
- Every `runSearch` call increments `state.token` and checks it after fetching the instance, receiving results, and resolving each batch's `r.data()` promises; stale responses are discarded so fast typing never renders old results. `astro:before-swap` also clears the debounce timer and increments `state.token` to invalidate in-flight renders.
- Page size is `PAGE_SIZE = 10`: the first batch renders 10 items and "load more" appends the next slice under the current token. The button hides once `state.shown >= state.results.length`.
- `syncUrlAndBack` updates the address bar with `history.replaceState`: non-empty trimmed terms set `?q=<trimmed>` and an empty term deletes `q`. It always writes the current `pathname + search` (even after clearing the term) to `sessionStorage["folio-search-back"]` inside a `try/catch`. The header entry's `syncSearchHref` uses that saved value only when it equals the locale's `/search` base or starts with `${base}/` or `${base}?`. On a 404 page it also inspects the first path segment to detect a non-root locale and build the right localized `/search` URL.
- When both the trimmed term is empty and `activeFilterObject()` returns no filters, `runSearch` does not call Pagefind: it clears results, hides the empty state and more button, and clears status text. A filter selection without a keyword still searches (see below).
- On success, status text uses `folio.search.resultCount` with `{count}` (result count) and `{ms}` (elapsed milliseconds, `Math.max(1, Math.round(...))`), and shows `folio.search.searching` while running. Zero results show `folio.search.empty`; load or query failures show `folio.search.unavailable` (or `folio.search.devHint` first in dev mode).
- Pagefind instances are cached per `state.instLang`: switching languages destroys the previous instance via optional `inst.destroy()` and initializes a fresh one, ensuring `document.documentElement.lang` matches the page locale before `inst.init()`. Because the root uses `transition:persist`, `initSearchPage` uses `data-folio-search-init` to avoid double-binding listeners. Returning to the page re-inits filters and resets `state.filters` when the language changed, or re-searches when only `?q=` changed. `initFilters` guards async filter loading with a separate `filterToken` and `root.isConnected`.

## Category filter tree

### Path keys and count source

The recursive tree replaces the old "top-level + direct children + flat extras chips" layout:

- **Tree keys**: on the server, `buildCategoryIndex(folioConfig.categories.tree)` builds the index and a recursive walk over the raw tree serializes `{ path: entry.path, name: resolveCategoryName(node, localeCtx.lang), children }` into `data-category-tree`. `entry.path` is the slugified full path per segment (such as `docs` and `docs/user`) and matches the `<span class="sr-only" data-pagefind-filter="category">{catPath}</span>` values emitted by `PageTitle.astro` verbatim.
- **Ancestor values on every document**: `PageTitle.astro` calls `resolveCategoryChainFromId(tree, docId, contentPrefix, site)` for the full ordered chain `[topLevel, ..., deepest]` and outputs one `data-pagefind-filter="category"` hidden span per ancestor, not just the deepest category. A document in a deep category therefore carries every ancestor category path as a `category` filter value.
- **Counts read subtree totals directly**: `initFilters` calls `inst.filters()` once. In `values = raw["category"]`, `values[node.path]` is already the subtree document count including all descendants, so rendering **never sums child counts** (which would multiply-count each article across its ancestor chain). Nodes with `count <= 0` (including `undefined`) are filtered out. If a node is visible but has no visible child nodes, it renders no child `<ul>` and shows an equal-width `.folio-search-cat-spacer` placeholder instead.
- **Panel visibility and responsiveness**: the filter panel starts `hidden` and unhides once `inst.filters()` returns non-empty groups and at least one group renders. If filter loading fails or yields no non-empty group, it stays hidden. The outer `<details class="folio-search-filter-details">` starts open on desktop; on first initialization, if `matchMedia("(max-width: 49.99rem)")` matches, it is set closed and marked `data-folio-mobile-set="1"` so later re-renders do not override the user. At widths `>=50rem`, whenever the panel is visible `.folio-search-layout` becomes a `15.5rem minmax(0, 1fr)` grid and the left panel is sticky (`inset-block-start: calc(var(--sl-nav-height, 4rem) + 1rem)`).
- Non-`category` Pagefind filter groups still render flat `.folio-search-chip` buttons (`aria-pressed` reflects selection, values with `count <= 0` skipped) inside `folio-search-filter-group` / `folio-search-filter-chips`.

### Recursive structure and tri-state interaction

The category section is a `.folio-search-filter-group` titled from `data-category-label` (`folio.categories.title`), with root `<ul class="folio-search-cat-tree">` and nested `<ul class="folio-search-cat-children">`. Each `.folio-search-cat-row` pairs an expand toggle (or spacer) with a category chip button, keeping their jobs strictly separate:

- **Expand/collapse caret button**: rendered only when a non-empty child list exists as `<button type="button" class="folio-search-cat-toggle" aria-expanded="..." aria-label="<node name>">` with a rotating caret SVG. A child `<ul>` starts unhidden based on `hasSelectedInside(node.path, selected)`: expanded when `selected` contains the node's own path or a strict descendant path, otherwise collapsed (so nested `<ul>`s start collapsed on a fresh visit with an empty selection). Clicking the caret only flips `aria-expanded` and the child list's `hidden` — it never changes selection or triggers a search.
- **Selection chip**: `<button type="button" class="folio-search-chip folio-search-cat-chip" role="checkbox" aria-checked="..." data-state="..." data-folio-cat-chip="1" data-filter-group="category" data-filter-value="<full path>">` with the escaped localized name and `.folio-search-chip-n` subtree count. Clicking a chip adds or removes only that `path` from `state.filters.category` (no automatic cascading to ancestors or descendants), syncs tri-state, re-renders the active-filter bar, and runs `runSearch(root, state.term)`.
- **Tri-state sync**: `syncCategoryTriState` reads `state.filters["category"]` (the `selected` set) and updates every category chip:

| `data-state` | `aria-checked` | Condition | Visual treatment |
| --- | --- | --- | --- |
| `all` | `"true"` | `selected.has(path)` (path itself is selected) | Accent border and soft accent tint, solid accent square before the label |
| `some` | `"mixed"` | Path itself is not selected, but a strict descendant (`p !== path && p.startsWith(path + "/")`) is selected | Translucent accent border, 2px accent dash inside the leading square |
| `none` | `"false"` | Neither self nor any strict descendant is selected | Default border and empty square |

- **Active filter bar and clearing**: `#folio-search-active-filters` above the results lists every selected value across all non-empty groups. Category values display their localized name from `collectCategoryNames` (falling back to the raw path). Each `.folio-search-active-chip` has a `×` remove indicator and calls `removeFilterValue` on click (for `category` this syncs tri-state and removes that single value, deleting the group key when the array empties). The trailing `.folio-search-active-clear` button (text from `data-clear-label`, i.e. `folio.search.clear`) calls `clearAllFilters` to wipe all filter groups, reset tri-state and `aria-pressed` on flat chips, and re-search. When `state.filters` is empty the whole bar is `hidden`.

### Pagefind filter query

The category group key is fixed as `CATEGORY_GROUP = "category"`, and in-memory `state.filters` has shape `Record<string, string[]>` (`state.filters.category` holds selected full category paths). Before calling Pagefind, `activeFilterObject()` converts them:

- Every non-empty value list becomes `{ [group]: { any: [...values] } }`, or `undefined` when there are no non-empty groups. The call is `inst.search(trimmed || null, filters ? { filters } : {})`. With selected categories and an empty input it therefore passes `null` as the term plus `filters`, supporting filter-only browsing without a keyword.
- Multi-select within a group must use `{ any: [...] }` (Pagefind OR semantics). Never pass a raw string array as a group's filter value — Pagefind treats string arrays as AND intersection, which for multiple categories almost always yields zero results.
- Because each article carries all of its ancestor path values, selecting a parent path alone (without also selecting every child path) matches the entire subtree. Selecting parent and child paths together still returns deduplicated Pagefind documents, while `inst.filters()` counts remain the unfiltered index counts.

## Header Search component contract

The `components/Search.astro` trigger (ported from BrushUp `121db7d2`) is `<a class="folio-search-link">` inside `<site-search>` (not Starlight's native modal `<button>`), containing the search SVG, `<span class="folio-search-txt">` text, and `<kbd class="folio-search-kbd">` shortcut hint (a modifier `<kbd>` with `data-folio-search-mod` plus the fixed letter `K`).

- **Breakpoints and width**: by default `.folio-search-link` is a square icon button (`inline-size` and `block-size` both `var(--folio-ctrl-h, 2.25rem)`, centered) and both `.folio-search-txt` and `.folio-search-kbd` are `display: none` via pure CSS. Phones (`<50rem`) and tablets (`50–72rem`) therefore get a single icon button that never squeezes the title/TOC pill or right-hand controls. Only `@media (min-width: 72rem)` (aligned with the desktop TOC breakpoint) widens the link to `inline-size: 11.5rem` with `justify-content: flex-start` and `padding: 0 0.65rem`, setting `.folio-search-txt` to `display: block` and `.folio-search-kbd` to `display: inline-flex; margin-inline-start: auto`.
- **Inline platform script**: the IIFE inside `<script is:inline data-astro-rerun>` only finds the current DOM's `site-search a.folio-search-link` and `[data-folio-search-mod]`, sets the modifier label to `⌘` when `navigator.platform` matches `Mac`/`iPhone`/`iPod`/`iPad` or to `data-folio-ctrl` otherwise, and sets `aria-keyshortcuts` to `Meta+K` or `Control+K`. It registers **no `window` keydown listener** and no longer touches `style.display`; visibility is pure CSS so view transitions never strand the shortcut at `display: none`.
- **Module script shortcut**: the module `<script>` keeps a module-level `let kbdBound = false` guard so `bindSearchShortcut` registers only one `window` `keydown` listener (`Meta+K` or `Control+K`, `e.key.toLowerCase() === "k"`). That listener looks up `site-search a.folio-search-link` **at event time** and calls `link.click()`. Even if ClientRouter replaces `site-search`, the handler needs no rebinding and never accumulates across navigations; each run of `bindSearchShortcut` calls `syncSearchHref()` first to refresh the back-to-results `href`.

## Styling

- Dynamically generated result, filter-tree, and active-filter nodes carry no Astro scoped attribute, so search page styles live in `<style is:global>` and component-generated classes all use the `folio-search-` prefix (generic chip classes stay separate from `category`-tree classes).
- `.folio-search-cat-chip::before` draws the leading tri-state square. `[hidden]` overrides are explicit — `.folio-search-cat-children[hidden]` and `.folio-search-active-filters[hidden]` use `display: none !important`, and `.folio-search-filter-details:not([open]) .folio-search-filters` sets `display: none` — so global flex/grid rules cannot beat native `hidden` or `<details>` semantics.
- Header `.folio-search-link` rules sit in `@layer starlight.core` and draw backgrounds, borders, and text from `--sl-color-*` tokens and `--folio-radius-control`.

## Relationship to sidebar externalization and SEO

- `perf.sidebarLazy` is independent of search filters, but shares the same crawl/index boundary: when enabled, the plugin injects the prerendered `/sidebar-data.json` endpoint (compact JSON with a SHA-256 digest used for both the `?v=` version parameter and `ETag`, `304` support, and `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`) and `routes/robots.txt.ts` appends `Disallow: <base>/sidebar-data.json` so crawlers do not fetch sidebar JSON as content (details in [Plugin subsystem](plugin.en.md)). The `/search` page itself never fetches `/sidebar-data.json`.
- `/search` `<meta name="description">` always comes from front matter `labels["folio.search.description"]` and is not rewritten by `seo.aggregateDescriptions`. That option (default `true`) controls aggregate descriptions on pages like `/categories`, `/archives`, and `/tags` (see [Categories](categories.en.md)). The visible lead paragraph uses the separate `labels["folio.search.lead"]` string — do not conflate visible lead copy with the meta description.
- Category filters only filter values on documents already in the Pagefind index. Category pages themselves set `pagefind: false` and `data-pagefind-ignore`, so they never appear as hits inside category subtrees.

## Verification

- Under `template: "splash"` the page still displays a visible `<h1>` and lead paragraph while source HTML has `pagefind: false`; switching locales changes the locale-keyed `transition:persist` key and builds the Pagefind instance for the new locale.
- Typing ten times quickly leaves results matching only the final input; `?q=` prefill, `Esc` clear, clear-button reset, and header-entry return to the previous search URL all work.
- With a four-level category tree, branches containing an active selection start expanded and unselected nested branches start collapsed; carets expand/collapse without searching, chips update `data-state` and `aria-checked` tri-state correctly, and a parent's `inst.filters()` count equals its subtree document count rather than the sum of child counts.
- With an empty keyword and one parent category selected, `{ category: { any: [...] } }` returns documents from the whole subtree; selecting sibling categories returns their union rather than an empty intersection; removing one active-filter chip and clicking Clear both re-search immediately.
- At a `60rem` tablet viewport the header search is a square icon button that does not crowd the TOC pill; at `>=72rem` it expands to the `11.5rem` wide trigger showing `⌘K` or Ctrl+K, and after repeated navigations the keyboard shortcut fires exactly once per press.
