# Chrome (shell and navigation)

> Status: finalized. Covers the header, sidebar, table of contents, title area, reader tip, pagination, related posts, footer, global Toast, BrowserNotice mount point, and the cross-component card-shadow and hover contract.

English | [中文](chrome.md)

## Responsibilities

- **Head**: emits `<meta name="theme-color">` ahead of the pre-paint inline `bootstrapScript` so theme, `data-mode`, code theme, table mode, fonts, font size, and reader-layout attributes apply synchronously with `data-folio-prefs-ready` set; mounts `<ClientRouter />`; loads `styles/mathml.css` (default) or `katex.min.css` conditionally; outputs deduplicated titles, structured OG/social meta, JSON-LD, RSS/Markdown discoverability links, and `ai-content-policy`; optionally enables `langPref` locale redirects; preloads only the bundled Maple Mono Regular WOFF2.
- **Header, PageFrame, MobileMenuToggle, and LanguageSelect**: render site title, configurable top-level `nav`, narrow-viewport title-to-TOC pill swap, optional three-state answer toggle, sidebar-guarded drawer toggle, search trigger, social icons, reader settings, `ThemeSelect`, and Folio's **icon-only custom dropdown `LanguageSelect`** (eliminating native Windows `<select>` menus). `PageFrame` and `MobileMenuToggle` (backed by `lib/mobile-nav.ts`) drive `<50rem` drawers via `html[data-folio-mobile-nav="open"]` and `.main-frame` focus trapping (`inert`) to avoid iOS Safari Popover conflicts. `PageFrame` also mounts `<BrowserNotice />` outside `.page` when `compat.browserNotice` is enabled.
- **Sidebar and SidebarSublist**: persist desktop sidebar collapse (`folio-sidebar-collapsed`), attach desktop native `popover` drawer behavior via `syncDesktopDrawerPopover` when the left column is hidden, and use external `?url` SVG icons instead of repeated inline SVGs. Category mirror links pair with `data-folio-mirror` for current-item highlighting (see [Multi-level categories](categories.en.md)).
- **BlockToc and MobileTableOfContents**: render a continuous visible-range highlight, persisted TOC folding (`folio-toc-folded`), back-to-top button, and `tocCompact` collapsing; render an empty mobile TOC bar (`--sl-mobile-toc-height: 0rem` below `72rem`) because the header pill handles narrow viewports. Both the header TOC pill and the right-column "On this page" title row carry a reading-progress ring (purely presentational SVG component `TocProgressRing.astro`): inside the header pill, phones (`<50rem`) show a 16px ring only while tablets (`50–71.99rem`) show an 18px ring plus an integer percentage; the right-column title row lays out ring + title on the left and the integer percentage on the right. The header search trigger is also icon-only below `72rem` so it never crowds the TOC pill (see [Search](search.en.md)).
- **PageTitle**: render an optional Notion-style `cover` parallax banner (longhand scroll-driven animation properties only), `<h1>` with `transition:animate="initial"`, description, the BrushUp-style split action button (Print, Copy/Download Markdown, "Ask AI" Web & Agent tabs, and MCP link gated by `printable`, `geo.rawMarkdown`, and `geo.mcp`), and the `copyable: false` guard. It also emits hidden ancestor-chain `data-pagefind-filter="category"` spans for search filtering.
- **MarkdownContent and ReaderTip**: wrap Starlight prose with an optional dismissible tip bar, question-heading fold scope, and optional encrypted gate.
- **Pagination, RelatedPosts, and Footer**: single-frame rounded `Pagination` and `RelatedPosts` (hybrid URL + IDF tag + category + recency scoring with deterministic build-time height-paired rows and zero client JS on docs; on-demand `lib/url-prediction.ts` on 404 with URL prediction, `ink` best-match badge, and a 1/2/3-column subcategory grid), plus a 2×2 footer with `copyright`, dynamic year sync, optional `poweredBy`, and deferred Umami analytics. `Footer.astro` also invokes the shared AdSense loader when `adsense` is configured.

## Visual unification and card hover

The visual unification sync (BrushUp `95ed3574` and `b3ef34eb`) aligns Chrome, recommendation cards, category components, and link cards around micro-shadow tokens, restrained hover fills, and dashed underlines.

### Shadow and radius tokens

`styles/palette.css` defines the micro-shadow source: `--folio-pill-shadow` is `0 1px 2px hsla(40, 20%, 4%, 0.35)` in dark schemes and `0 1px 2px hsla(40, 20%, 20%, 0.08)` under `:root[data-mode="light"]` (`gray`, `green`, `cream`); `--folio-card-shadow` points to `var(--folio-pill-shadow)`. Components write `box-shadow: var(--folio-card-shadow, none)` (small pills use `var(--folio-pill-shadow, none)`), keeping light paper surfaces nearly flat with a faint contact edge and avoiding heavy shadows on dark paper.

### Text-link hover contract

- `styles/chrome.css` first removes default underlines from non-prose links via `.folio-site-nav a:not(.current)`, `.sidebar-content a`, `.folio-toc-item`, `.folio-footer-link`, `.folio-footer-brand`, and related rules, changing color to `var(--sl-color-text-accent)` on hover.
- The **accent color plus dashed underline** rule is prefixed with `html` for higher specificity and targets exactly these selectors, excluding current/active items and icon or pill controls:

  | Area | Selector condition (all followed by `:hover`) |
  | --- | --- |
  | Top-bar site navigation | `.folio-site-nav a:not(.current):not([aria-current="page"])` |
  | Left sidebar links | `.sidebar-content a:not([aria-current="page"])` |
  | Right TOC items | `.folio-toc-item:not([data-folio-active="true"]):not([aria-current="true"])` |
  | Header narrow TOC dropdown links | `.folio-htoc-list a:not([aria-current="true"])` |
  | Footer text links and brand | `a.folio-footer-link`, `a.folio-footer-brand` |

  Matches receive `color: var(--sl-color-text-accent)`, `text-decoration-line: underline`, `text-decoration-style: dashed`, `text-underline-offset: 4px`, and `background-color: transparent`. Current items with `.current` or `aria-current`, TOC items with `data-folio-active="true"`, footer social icon links, and icon buttons are excluded from the dashed underline.

### Pagination, RelatedPosts, and 404 category cards

- **`.pagination-links`**: single-frame grid (1 column by default, 2 columns at `>=48rem`), `overflow: hidden`, 1px `gray-5` border, `--folio-radius-xl` radius, and `box-shadow: var(--folio-card-shadow, none)`. Inner `a[rel="prev"]`/`a[rel="next"]` keep `box-shadow: none`, adjacent items use hairline dividers, and `.link-title` is single-line ellipsis. Pagination links themselves still get `background: var(--sl-color-gray-6)` on hover (they do not use RelatedPosts' transparent hover rule).
- **RelatedPosts (`.folio-related`)**: `.folio-related__card` takes `var(--folio-card-shadow, none)`. `.folio-related__link` explicitly sets `background: transparent` on `:hover` and `:focus-visible` (no gray-6 hover block), changing text to accent color and giving `.folio-related__name` a dashed underline at 4px offset. Titles `.folio-related__name` and descriptions `.folio-related__desc` remain 2-line `-webkit-line-clamp: 2` truncations; the grid is 2 columns at `>=48rem` with an odd last card spanning both columns.
- **404 subcategory grid (`.folio-404-cats`)**: `.folio-404-cats__grid-card` uses the same micro-shadow, with hairline borders in its 1/2/3-column grid (`data-cols` controls columns; for 5 items the last spans 2 columns and for 7 items "View all" spans the full row). `.folio-404-cats__link` hover background changes to `transparent`, and `.folio-404-cats__name` is single-line ellipsis with a dashed underline at 4px offset on hover.
- **Print shadow removal**: `styles/chrome.css` `@media print` sets `box-shadow: none !important` on `.pagination-links`, `.folio-related__card`, and `.folio-404-cats__grid-card`. Component print shadow removal for CategoryCard, CategorySubTree, and PostRows is covered in [Categories](categories.en.md), and standalone shell print rules in [Print export](print.en.md).

### Link card single-line ellipsis and hover surfaces

In `styles/kit.css`, `GitHubCard`, `BilibiliCard`, and Starlight `.sl-link-card` share a card frame: 1px `gray-5` border, `--folio-radius-md` (8px) radius, `var(--sl-color-bg)` background, and now `box-shadow: var(--folio-card-shadow, none)`. These link cards intentionally retain a warm gray hover surface on hover — `color-mix(in srgb, var(--sl-color-gray-6) 65%, var(--sl-color-bg))` with a 55% accent-mixed border — unlike RelatedPosts' transparent hover.

Text truncation was tightened from wrapping or 2-line clamp to single-line ellipsis:

- **GitHub cards**: repo name `.folio-github-card-name` (`owner/repo`) changed from `overflow-wrap: anywhere` to `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`; description `.folio-github-card-desc` changed from natural wrapping to the same single-line ellipsis (empty descriptions still hide via `:empty`).
- **Bilibili cards**: title `.folio-bili-card-title` changed from `overflow-wrap: anywhere` to single-line ellipsis; description `.folio-bili-card-desc` changed from `display: -webkit-box` with `-webkit-line-clamp: 2` to `display: block` single-line ellipsis; uploader name `.folio-bili-card-up > span` gains `min-width: 0` and single-line ellipsis (the `1.125rem` round avatar is never squeezed).
- **`.sl-link-card`**: inherits the updated shared frame shadow and hover fill, but its inner `.title` still uses `overflow-wrap: anywhere` wrapping and `.description` is still ordinary block text. Do not apply the GitHub/Bilibili single-line truncation assumption to `.sl-link-card` titles.

## Reader layout gating and cross-page sync

The layout preference fix (BrushUp `29289303` sync) addresses two bugs: CSS hiding sidebars on bare SSR HTML before JS runs, and slow-network ClientRouter swaps flashing or sticking on default dark theme/default layout.

### `data-folio-prefs-ready` CSS gating

In `styles/layout.css`, every rule for **column ghosting, hiding, and column-space reclamation** that depends on JS-computed attributes now requires `html[data-folio-prefs-ready]`:

- Inside `@media (min-width: 50rem)`, left/right ghost hiding becomes `html[data-folio-prefs-ready][data-folio-ghost~="left"] .sidebar-pane` and the corresponding `right` / `.right-sidebar-container` rules (`visibility: hidden`).
- Rules that `display: none !important` sidebars omitted from `data-folio-columns`, as well as the rule resetting `--sl-content-inline-start: 0px` when the left column is absent, are all prefixed with `html[data-folio-prefs-ready]`.
- In the tablet band (`50rem` to `71.99rem`), all rules promoting the right TOC under `data-folio-layout="no-nav"` into a fixed 15rem right column (`.main-frame` `padding-inline-end: 15rem`, `.right-sidebar-container`, `.right-sidebar-panel`, and `.right-sidebar` positioning/width) start with `html[data-folio-prefs-ready][data-folio-layout="no-nav"]`.

Bare SSR HTML therefore carries no `data-folio-prefs-ready` before pre-paint or module scripts run and can never have sidebars hidden by premature `data-folio-columns` or `data-folio-ghost` attributes. Header-area visibility (`data-folio-header`) and content width presets (`data-folio-width`) are declarative attribute rules outside this `prefs-ready` gate; site custom CSS should never set `data-folio-prefs-ready` manually to force hiding.

### JS attribute writes and pre-paint fallback

- In `lib/reader-prefs.ts`, `applyAll(doc, innerWidth, ...)` calls `applyThemeOnly` (writing `data-theme`, `data-mode`, theme-color meta, and code theme) and applies layout, header, table, width, `columns`/`ghost`/`drawer` attributes, then explicitly runs `root.setAttribute("data-folio-prefs-ready", "1")` before writing `--folio-w-wide`, `--folio-w-full`, font-size, and block-gap variables. `applyViewport(doc, innerWidth, ...)` only recomputes width, `columns`/`ghost`, `drawer`, and width-control visibility, and also writes `data-folio-prefs-ready="1"` (it does not modify `data-theme`).
- The inline `bootstrapScript` in `Head.astro` defines a self-contained `applyPrefs(doc)` that needs no module loading. It runs immediately on `document` during initial load, synchronizing theme, `data-mode`, code theme, `meta[name="theme-color"]`, CJK/Latin font attributes plus non-blocking font stylesheets, and layout/header/table/width/column attributes, setting `data-folio-prefs-ready="1"` before drawer and reclaim attributes.
- Cross-page hooks are bound only once behind `window.__folioHeadPrefsBound`: on `astro:before-swap`, when `event.newDocument` exists, `applyPrefs(event.newDocument)` runs immediately so the incoming document already carries correct `data-theme`, `data-mode`, and layout attributes before DOM replacement; on `astro:after-swap`, `applyPrefs(document)` runs again on the live document to cover module-script timing races.
- Module code provides a second layer: `ThemeSelect.astro` runs `applyAll(event.newDocument, window.innerWidth)` on `astro:before-swap`, wraps `event.swap` so `applyAll(document, window.innerWidth)` executes right after the original `swap()`, and calls `applyAll` again on `astro:after-swap` alongside menu initialization. Together the inline and module guards prevent slow-network theme resets to dark or layout resets to default. Theme sweep interruption and the 420ms duration contract are documented in [ThemeSelect and reader settings](theme-select.en.md).

## Global Toast and BrowserNotice mount

### Toast visual and layer tokens

`styles/toast.css` is injected globally in the plugin `folioCss` array (after `tables.css`) and styles all `.folio-toast*` surfaces without per-page imports:

- The stack is `<ol class="folio-toast-stack not-content" data-folio-toast-stack aria-live="polite" aria-atomic="false">` appended to `document.body`, fixed at physical bottom-right (`right: 16px; bottom: 16px`) with width `min(360px, calc(100vw - 28px))` and `z-index: 10050`. The stack itself has `pointer-events: none` while individual `.folio-toast` items restore `pointer-events: auto`, and `:empty` stacks use `display: none`.
- **Top-layer promotion**: `lib/kit/toast.ts` sets `popover="manual"` when `showPopover`/`hidePopover` are supported, re-promoting non-empty stacks via a hide-then-show popover cycle to keep them in the browser's top layer above other overlays, and hiding the popover when the stack empties. Browsers without native popover support fall back to fixed positioning plus the high z-index.
- Card surfaces use `--sl-*` and `--folio-*` tokens: 1px border from a 24% `color-mix` of `--folio-toast-accent` with `--sl-color-gray-5`, `var(--folio-radius-lg, 16px)` radius, a 5% accent tint over `--sl-color-bg` background, `var(--sl-color-fg)` text, and resting `box-shadow: var(--sl-shadow-md, ...)`. Expanded stacks (`.folio-toast-stack.is-expanded`) and resting-item `:hover`/`:focus-within` upgrade to `var(--sl-shadow-lg, ...)` with a `-2px` lift. `--folio-toast-accent` varies by class: `is-default`/`is-primary` use `accent`, `is-success` uses `green`, `is-warning` uses `orange`, and `is-danger` uses `red`.
- Stacking offset, scale, opacity, and saturation are driven by `--folio-toast-stack-*` custom properties. Under `prefers-reduced-motion: reduce`, card transitions and the progress-bar animation are disabled. `@media print` sets `.folio-toast-stack { display: none !important; }`. Programmatic APIs (`addToast`, `emitToast`, etc.) are exported from the package root.

### `<BrowserNotice />` mount point and lifecycle

Option flags, browser detection heuristics, and download targets are detailed in [Plugin subsystem](plugin.en.md); the Chrome contract is mount placement and cross-page cleanup:

- **Mount point**: `PageFrame.astro` renders `{folioConfig.compat.browserNotice && <BrowserNotice />}` outside the `.page` shell container as a sibling of `.page` (after the page div). `BrowserNotice.astro` also checks `folioConfig.compat.browserNotice` itself and renders `.folio-browser-notice.not-content[data-folio-browser-notice-root]` only when enabled.
- **Host contents**: SSR emits no `<dialog>` inside the host. It emits localized `data-label-*` strings, `<template data-folio-browser-icon="...">` templates wrapping SVG `<use>` icons, and a `.folio-browser-fallback` button. The `<dialog>`, download lists, and backdrop are built imperatively by `initFolioBrowserNotice(root)` in `lib/browser-notice.ts` and appended to `document.body` on demand, avoiding duplicate dialogs across ClientRouter swaps. `.folio-browser-fallback` is `display: none !important` by default and appears as a fixed bottom-right help button only inside `@supports not (color: color-mix(in srgb, red, red))`.
- **Deduplication and mount cleanup**: `BrowserNotice.astro`'s script keeps a `cleanups: Map<HTMLElement, () => void>` map from root element to its cleanup callback. `mountRoots()` first iterates the map and runs the idempotent cleanup for roots no longer `isConnected`, deleting their entries, then initializes only current DOM roots not already in the map. It runs `mountRoots()` on initial execution and `astro:page-load`, and removes stray `dialog[data-folio-browser-dialog]` and `[data-folio-browser-backdrop]` nodes on `astro:before-swap`. The component does not attach a permanent MutationObserver per host; disconnected hosts are cleaned up idempotently during that `astro:page-load` scan or via the instance-level `onPageLoad` check described next.
- **Instance cleanup**: the idempotent `cleanup` returned by `lib/browser-notice.ts` removes its `astro:before-swap` and `astro:page-load` listeners, clears the copy timer, unbinds the Escape keydown listener, and removes dialog and backdrop DOM nodes. Its internal `onBeforeSwap` closes the dialog and removes those nodes before any ClientRouter swap. Its internal `onPageLoad` calls `cleanup()` immediately if `!root.isConnected`, otherwise re-evaluates notice eligibility. Both page swaps and disconnected roots therefore clean up without leaving orphan `<dialog>` elements or global keyboard listeners.

## Footer analytics and script loading

The footer is a configurable 2×2 structure (`copyright`, `data-footer-year` dynamic year sync, optional `poweredBy`, and the stats block) with all labels resolved through i18n and zero hardcoded site IDs or private brand strings in theme source. Umami logic lives in `lib/umami-stats.ts`:

- `Footer.astro` and `FullscreenShell.astro` share `scheduleFolioAnalytics` script loading and `trackFolioPageview` virtual pageview tracking. `trackFolioPageview` deduplicates by full `pathname + search` (`window.__folioUmamiLastUrl`), queues the latest pending virtual PV while Umami has not loaded yet, and flushes it after `script.js` loads — covering `history.replaceState` state updates that Umami's auto-tracker misses. `scheduleFolioAnalytics` registers a single `astro:page-load` listener guarded by `window.__folioUmamiPageLoadBound` to keep the deduplication baseline synced. Footer counters are queried once on entry by `mountFolioFooterAnalytics` according to `footer.analytics` (with TTL caching in in-memory `memoryCache` and `sessionStorage` keys prefixed `folio-umami:`, and zero background polling), displaying Views and Online (`—` placeholder when no value is available).
- **Actual DOM presence fix**: `scheduleFolioAnalytics(scripts, websiteId = "")` no longer trusts the module-level `scheduledScriptKeys` set blindly. `hasTrackingScriptInDom(src)` checks `Array.from(document.scripts)` for a matching `data-folio-analytics-src`, resolved `el.src`, or raw `src` attribute:
  - If the script is already in the DOM, its key is added to `scheduledScriptKeys` and injection is skipped.
  - If the script is absent from the DOM but its key remains in `scheduledScriptKeys` (for example, the node was removed by a view transition or third-party script, or only marked earlier), the stale key is deleted and re-added to the pending list so injection can run again.
  - Actual injection (`injectTrackingScripts`) also re-checks DOM presence so concurrent schedules never insert duplicate nodes.
- **Disable switch still honored**: whenever `localStorage.getItem("umami.disabled") === "1"` (`isAnalyticsDisabled()`), `scheduleFolioAnalytics` skips scheduling, and both `trackFolioPageview` and the `injectTrackingScripts` loop return immediately — injecting no script and sending no pageview. Normal scheduling happens after `window.load` plus an idle callback (`requestIdleCallback` with 2000ms `timeout`, or `setTimeout` 1200ms fallback). Scripts are appended with `defer` to `document.head`; sources ending in `/script.js` or containing `/script.js?` also attach a `load` listener that syncs the initial pageview baseline before flushing any queued virtual PV.
- **Shared AdSense loader**: `lib/umami-stats.ts` also exports `scheduleFolioAdSense({ client, scriptSrc })` (named-exported from root `index.ts`), which `Footer.astro` calls when `folioConfig.adsense` is present. It is idempotent and deferred: it initializes the `window.adsbygoogle` array queue immediately, skips paths containing `/print/`, checks both the `window.__folioAdsenseScriptAdded` flag and actual DOM (`script[src*="adsbygoogle"]` or exact `scriptSrc` match), and uses `window.__folioAdsenseScheduled` to prevent duplicate queued injections. On script error it resets both flags and removes the failed `<script>` node so a later manual retry can succeed.

## Public contract

- All component UI strings go through `Astro.locals.t()` or `folioT()`; single-language UI sentences must not be hardcoded inside components (props such as `latestLabel = "Latest"` exist as fallbacks and routes pass localized values).
- Top-bar navigation comes from the `nav` option (default `[]`); multilingual sites automatically show Folio's custom icon-only `LanguageSelect` dropdown on the right side of the header.
- Icons use `assets/icons/*.svg?url` via `iconHref()` with `<use href>`; components do not hand-write repeated `<path>` shapes.
- TOC rendering shares `buildTocEntries` from `lib/toc.ts`: strip the `_top` synthetic root, keep a 5px column gap on skipped heading levels without floating guide lines, and perform zero DOM geometry reads on the scroll path. The progress ring and percentages are driven centrally by `lib/toc-progress.ts` using continuous article-body reading progress (threshold line = `--sl-nav-height` + 24px): passive `scroll`, `resize`, and `ResizeObserver` callbacks coalesce into one `requestAnimationFrame` whose scroll frames read only `scrollY` with no geometry reads; arc `stroke-dashoffset` is quantized to 0.001px and written only on change, percentages update only on integer changes, and both ring and percentage are `aria-hidden`. `astro:before-swap` cleans up session listeners, while `astro:page-load`, `folio:content-unlocked`, and `pageshow` (bfcache restore) remount and `folio:prefs-changed` only remeasures.
- Reader-layout rules must rely on root attributes written by `reader-prefs.ts` or `Head.astro`; do not introduce a parallel local-storage key or local `data-*` attribute to hide sidebars.
- Toast classes (`.folio-toast-stack`, `.folio-toast`, `.folio-toast__*`) and shadow tokens `--sl-shadow-md`/`--sl-shadow-lg` are global contracts; overriding `--sl-shadow-*` in a host theme also changes Toast and dropdown shadows.

## Dependencies

- `virtual:starlight/components/*` and `@astrojs/starlight/components/*` (`SidebarPersister`, `SidebarRestorePoint`, `MarkdownContent`, `StarlightPage`).
- `virtual:starlight-theme-folio/config`, `lib/toc.ts`, `lib/reader-prefs.ts`, `lib/sliding-indicator.ts`, `lib/umami-stats.ts`, `lib/browser-notice.ts`, and `lib/mobile-nav.ts`.
- `styles/palette.css`, `styles/layout.css`, `styles/chrome.css`, `styles/toast.css`, `styles/kit.css` (shared link-card section), and `styles/browser-notice.css`.

## Failure modes

- **Omitting `LanguageSelect`**: a custom Header without `LanguageSelect` leaves multilingual sites with no language switcher.
- **Shorthand animation**: using the `animation` shorthand on scroll-driven cover parallax breaks under CSS minifiers; use longhand properties only.
- **Missing `transition:animate="initial"`**: causes Astro to emit kilobytes of inline keyframe CSS per transition name; conversely, external and `_blank` links must not carry `transition:name`.
- **Hiding sidebars without `data-folio-prefs-ready`**: custom CSS keyed only on `[data-folio-columns=...]` hides SSR sidebars before scripts run and causes layout shift.
- **Trusting script-injected flags without DOM checks**: SPA swaps can remove script nodes; a pure in-memory Set like the old loader never re-injects Umami afterwards. Rely on `scheduleFolioAnalytics`'s built-in DOM check instead of maintaining a parallel set.
- **Hardcoding a `<dialog>` inside the SSR notice host**: ClientRouter swaps duplicate same-ID dialogs; keep using `BrowserNotice`'s imperative singleton and `astro:before-swap` cleanup.

## Verification

- Across desktop (`>=72rem`), tablet (`50–72rem`), and mobile (`<50rem`) breakpoints, header controls align to one height, search stays icon-only on tablets and phones, and the mobile TOC pill and sidebar drawer open cleanly.
- Inactive top-nav links, sidebar links, TOC items, and footer text links show accent color plus a 4px dashed underline on hover, while current-page links, social icons, and icon buttons show none. `Pagination` has a micro-shadow, and RelatedPosts and 404 category links have no gray-6 hover fill.
- Long GitHub repo names/descriptions and Bilibili titles/descriptions/uploader names truncate to a single ellipsis line instead of wrapping or clamping to two lines.
- With client JS disabled or blocked, bare SSR HTML keeps left and right sidebars visible. Simulating slow-network navigations (including theme changes and a custom `no-nav` layout, then back/forward) shows `event.newDocument` already carrying the right `data-theme`, `data-mode`, and layout attributes before swap, with no flash back to dark theme or default layout.
- After removing an injected Umami `<script>` node, calling `scheduleFolioAnalytics` again re-inserts it; setting `localStorage["umami.disabled"] = "1"` suppresses both script injection and pageview tracking. With AdSense enabled, repeated navigations leave exactly one AdSense script node and `/print/...` pages inject none.
- With `compat.browserNotice` enabled, its host sits outside `.page`; after repeated ClientRouter navigations `body` holds at most one browser-notice `<dialog>` with no leftover backdrop or duplicate listeners, and print preview shows neither Toast nor card shadows.
