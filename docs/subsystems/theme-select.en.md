# ThemeSelect and reader settings

> Status: finalized. Splits the `ThemeSelect` dropdown menu and the `ReaderPrefs` settings popover on top of the shared `lib/reader-prefs.ts` state engine; theme switching uses an interruptible 420ms diagonal wipe.

English | [中文](theme-select.md)

## Responsibilities

- **ThemeSelect**: overrides Starlight's `ThemeSelect` with a paper-and-ink palette menu (`system` always first, remaining entries controlled by `accents`) plus an expandable Code Theme section offering 12 Shiki themes (default palette-aligned `folio` plus 11 curated presets, switched via CSS variables and a root attribute with no re-render JS). Paper color changes run a diagonal View Transition wipe guarded by `abortActiveTransition`.
- **ReaderPrefs**: renders the reading-settings popover when `prefs: true`, exposing page layout, content width, header visibility, 3-state table display, CJK/Latin font selectors, code highlight theme, font-size and block-gap sliders, and optional default answer and print table-pair controls. The panel is organized into four collapsible accordion groups — Layout, Tables, Fonts & code, and Answers & print (`PrefsGroup.astro` + `lib/prefs-accordion.ts`; the Fonts group starts collapsed and each summary mirrors the group's current values with a smooth fly-in on open). Popovers coordinate via `lib/popover-manager.ts` for mutual exclusion and smooth position/size transitions (`animatePopoverBounds`).
- **ThemeProvider**: empty override preventing Starlight's native `light | dark` script from clobbering the four-scheme paper theme attribute.
- **State sync**: `lib/reader-prefs.ts` acts as the runtime single source of truth across the `Head.astro` pre-paint script, `astro:before-swap`/`astro:after-swap` transitions, window resizes, and the print shell. Layout rules gate on `data-folio-prefs-ready` (see [Chrome](chrome.en.md)).

## Public contract

### ThemeSelect menu contract

- **Root and trigger**: outer `<div class="folio-theme-select not-content" data-folio-theme-select>`; trigger `<button type="button" class="folio-theme-trigger" data-folio-theme-trigger aria-haspopup="menu" aria-expanded="false">` with `aria-label` and `title`, sized to `--folio-ctrl-h` (default 2.25rem) and `--folio-radius-control` (8px radius), showing only the palette SVG icon.
- **Menu container**: the current source uses `<div class="folio-theme-menu" role="menu" hidden data-folio-theme-menu data-folio-popover="">` (not `<ul role="menu">`), containing:
  - `<ul class="folio-theme-list" role="none">`: `<li role="none">` wrappers around `button[role="menuitemradio"][aria-checked][data-folio-theme-option]` with a 14px swatch on the left (a monitor SVG icon for `system` instead of a swatch), sharing the `.folio-menu-option` active indicator (2.5px left accent rail + soft accent tint and foreground emphasis, no right checkmark).
  - `<div class="folio-theme-divider" role="separator">` and `.folio-theme-code-section`: a `button.folio-theme-code-toggle[aria-expanded]` showing the Code Theme label, current code theme label, and caret, above `<ul class="folio-theme-code-list" role="group" hidden data-folio-code-list>` with 12 `button[role="menuitemradio"][data-folio-code-option]` buttons (three-dot swatches plus label).
- **Popover coordination and placement**: the menu registers via `registerPopover({ root, menu, close: closeMenu })`, calling `closeAllMenus(root)` and `notifyPopoverOpen(root)` on open. `positionThemeMenu` opens downward or sets `data-flip="up"` when space below is tight and above is larger; window resizes smoothly reposition open menus with `animatePopoverBounds`. `data-folio-theme-init="1"` prevents duplicate listener binding per root.
- **Keyboard and focus**: clicking the trigger toggles the menu (focusing the current `aria-checked="true"` paper option or the first one on open). On the trigger, `ArrowDown`, `Enter`, or `Space` opens and focuses the selected option, and `ArrowUp` opens and focuses the last focusable item (including the code-theme toggle and expanded code options). Inside the menu, `ArrowDown`/`ArrowUp` wrap focus through focusable items, `Home`/`End` jump to first/last, `Escape` closes and restores focus to the trigger, and `Tab` closes without trapping focus; clicking outside closes all menus. Closing the menu also collapses the code-theme sublist.
- **Paper state**: menu items are `system` plus `accents` entries, while the `ThemeChoice` type supports `system | gray | green | cream | dark` (`isThemeChoice` validates those five values and falls back invalid stored values to `system`; `Head.astro`'s bootstrap script additionally maps legacy stored `light` to `cream`). `resolveTheme("system")` resolves via `prefers-color-scheme` to `gray` (light) or `dark` (dark). The global `darkMq` `change` listener calls `applyThemeOnly(document)` and dispatches `PREFS_EVENT` only when the stored choice is still `system`.
- **Attribute and storage writes**: `applyThemeOnly(doc)` writes `html[data-theme]` and `html[data-mode]` (`light` for `gray`/`green`/`cream`, `dark` for `dark`) and updates `meta[name="theme-color"]` to the matching paper color (`#edf0f2`, `#ebf2e9`, `#f3f1ec`, or `#1d1c18`). `setPref("theme", next)` persists to `localStorage["folio-theme"]`, runs `applyAll`, and dispatches `folio:prefs-changed` with `detail: { kind: "theme", value: next }`.
- **Code theme switching**: clicking `[data-folio-code-option]` calls `setPref("codeTheme", nextCode)` and `syncThemeMenus()` directly — it **does not run the paper View Transition wipe**. It stores under `folio-code-theme`; `applyCodeThemeOnly` removes `html[data-folio-code-theme]` for default `folio` and writes the theme id for the other 11 themes, which `styles/code-themes.css` CSS variable rules apply immediately.

### Theme sweep transition

Runtime behavior lives in `ThemeSelect.astro` and styles in `styles/base.css`, aligned with BrushUp `598f3c1c` on duration and interruptibility:

- **Entry point**: clicking a paper option calls `closeMenu(true)` and then `runThemeTransition(() => setPref("theme", next))`. Code theme changes, window resizes, and `system` media-query changes do not call `runThemeTransition` (resizes and media changes apply theme directly).
- **Fallback and immediate apply**: when `document.startViewTransition` is unavailable or `reducedMotion()` (`prefers-reduced-motion: reduce`) matches, `runThemeTransition` calls `abortActiveTransition()` first to clean up any stale theme transition, then runs `apply()` immediately without adding `theme-transition`.
- **Start and sequence guard**: when supported and motion is allowed, it calls `abortActiveTransition()` first to end any prior sweep, adds `theme-transition` to `document.documentElement`, runs `const seq = ++transitionSeq`, and calls `startVT.call(document, apply)`. The returned `ThemeViewTransition` is stored in module-level `activeTransition`. Its `finished` promise runs `.catch(() => undefined).finally(...)`, and the `finally` callback clears `activeTransition` and removes `theme-transition` **only when `seq === transitionSeq`**. Once an old transition is superseded, its late-settling `finished` promise can never strip the newer sweep's class.
- **CSS duration and mask (`styles/base.css`)**:
  - `html.theme-transition::view-transition-group(root)`: `animation-duration: 420ms` (shortened from 1000ms/1s) and `animation-timing-function: var(--folio-ease-out)`.
  - `html.theme-transition::view-transition-new(root)`: an inline SVG linear-gradient triangular `mask` anchored `top right` at size `0` with no-repeat, animated with `animation: folio-theme-mask-scale 420ms var(--folio-ease-out) both`. `@keyframes folio-theme-mask-scale` animates the endpoint to `mask-size: 200vmax`, wiping in the new paper color along a diagonal soft gradient edge.
  - `html.theme-transition::view-transition-old(root)`: `animation: none; z-index: -1` so the old snapshot sits still underneath.
- **Snapshots never intercept input**: `::view-transition`, `::view-transition-group(*)`, `::view-transition-image-pair(*)`, `::view-transition-old(*)`, and `::view-transition-new(*)` all receive `pointer-events: none !important` globally (and `html.theme-transition::view-transition` repeats it). Pointer clicks, hovers, and touches anywhere during a sweep pass straight through to the real DOM.
- **Non-theme root cross-fade disabled**: `html:not(.theme-transition)::view-transition-group(root)`, `html:not(.theme-transition)::view-transition-old(root)`, and `html:not(.theme-transition)::view-transition-new(root)` get `animation: none !important; animation-duration: 0s !important; mix-blend-mode: normal`, removing default root cross-fade ghosting during normal page navigations. The selectors target only the `root` group/old/new pseudo elements, so **named element morphs with `view-transition-name`** (such as `folio-vt-*` title transitions) keep their own transition animations untouched.

### Interruption and re-entrancy lifecycle

`abortActiveTransition()` and its global listeners ensure the sweep never gets stuck or blocks the next interaction:

- **Idempotent early return**: `abortActiveTransition` returns immediately when `activeTransition` is null and the root lacks `theme-transition`. Otherwise it calls `activeTransition?.skipTransition?.()`, sets `activeTransition = null`, increments `transitionSeq` (invalidating old `finally` callbacks), and removes `theme-transition`. A `skipTransition()` rejection from the old `finished` promise is swallowed by `.catch(() => undefined)`, producing no unhandled rejection.
- **Once-only binding guard**: global listeners are registered inside `bindGlobalThemeListeners()` behind a `let globalBound = false` guard so they attach once per page session (never accumulating across `astro:page-load` or menu re-init):
  - `document` `pointerdown` with `{ capture: true, passive: true }`;
  - `document` `touchstart` with `{ capture: true, passive: true }` **only when `!("PointerEvent" in window)`** (modern PointerEvent browsers do not also bind `touchstart`);
  - `document` `keydown` with `{ capture: true, passive: true }` (aborts only, never `preventDefault()`);
  - `document` `astro:before-preparation` (no extra listener options), aborting any unfinished sweep when client-side navigation preparation starts.
- **Capture phase wins**: pointer, touch, and keyboard aborts run in the capture phase before the event reaches page targets, so the same interaction continues onto clean, interactive real DOM. The menu's normal outside-click close behavior still runs afterward on click.

### ReaderPrefs panel contract

- Mounting: when `prefs: true`, renders `.folio-prefs-popover[data-folio-popover]`; segmented button groups use `data-pref-group`/`data-pref` with `role="radio"`/`aria-checked` state synced per group.
- Sections and values:
  - Layout (`all | no-toc | no-nav | clean`, gated on pages without a sidebar by `data-has-sidebar`), content width (`default | wide | full`, gated by breakpoint and layout), header area (`show-all | hide-title | hide-cover | hide-both`), and table display (`wrap` fit & wrap, `full` stretch, `scroll` horizontal scroll — `full`/`scroll` write `data-folio-table` and default `wrap` removes the attribute).
  - CJK font, Latin font, and code highlight theme all use Folio's custom `<SelectDropdown>` (trigger `aria-haspopup="listbox"`, popup `role="listbox"`, options `role="option"`, `position: fixed` popup to avoid clipping) — zero native `<select>` elements. Font options come from `fonts.cjk`/`fonts.latin` (default 12 CJK and 8 Latin; see [Fonts](fonts.en.md)).
  - Font size: 10 `FONT_PRESETS` entries (`8pt`, `9pt`, `10pt`, `11pt`, `12pt`, `13pt`, `14pt`, `16pt`, `18pt`, `20pt`), default index `DEFAULT_FONT_IDX = 4` (`12pt`). Block gap: 10 `GAP_PRESETS` entries (`0.25em` through `2.5em` preset steps), default index `DEFAULT_GAP_IDX = 5` (`1.3em`). `input[type="range"]` sliders drive preset indices and update the value readout live.
  - With `answers` enabled, adds four default-answer `role="radio"` modes `expanded | collapsed | end | hidden` (`AnswerMode`, default `DEFAULT_ANSWERS = "collapsed"`, stored in `folio-answers-default`; `applyAll` adds class `answers-hidden` to `<html>` when mode is `hidden` or `end`) plus print answer settings (`folio-print-auto-mcq` and `folio-print-table-pairs`, default pair count `DEFAULT_PRINT_PAIRS = 3`).
- **Collapsible groups**: four `details.folio-prefs-group[data-folio-prefs-group]` (`layout` / `table` / `font` / `answers`, the `answers` group only rendered when answers are enabled) are rendered by `PrefsGroup.astro`; `layout`, `table`, and `answers` start open while `font` starts collapsed. Each summary mirrors the group's current selection on the right (`data-folio-prefs-to` targets the checked radio, dropdown label, or font-size readout); on open the summary text flies via WAAPI to its matching control and fades out, reversing on close. `togglePrefsGroup` in `lib/prefs-accordion.ts` shares the `DETAILS_MOTION` (280ms) timeline with `smooth-details.ts`, reverses from the current position on rapid re-clicks, and respects `prefers-reduced-motion`. The popover height is `auto` and follows the group animation frame by frame; once a group settles open, `initSlidingIndicators` re-seats its sliding indicators.
- **Unified event**: `setPref` runs `applyAll` and dispatches `CustomEvent(PREFS_EVENT)` (`folio:prefs-changed`) with `detail: { kind, value }`, keeping TOC, sliding indicators, and answer appendices synchronized.
- **Reset button**: the `data-prefs-reset` button calls `resetAll()`, removing storage keys for code theme, layout, header, table mode, content width, font-size index, gap index, CJK/Latin fonts, answer default mode, and print answer settings, then runs `applyAll` and dispatches two `folio:prefs-changed` events: `{ kind: "reset", value: "all" }` followed by `{ kind: "answers", value: readAnswers() }`. `resetAll()`'s removal list **does not include `folio-theme`**, so resetting reader preferences keeps the current paper theme and resets only the code highlight theme.

## State sync and cross-page swap

- `ThemeSelect.astro`'s `astro:before-swap` listener does three things: when `event.newDocument` exists, it copies the four font default/valid-list `data-folio-*` metadata attributes from the current `document.documentElement` only if missing on the target root, and calls `applyAll(event.newDocument, window.innerWidth)`; when `event.swap` is a function, it wraps it so `origSwap()` is followed immediately by `applyAll(document, window.innerWidth)`.
- `astro:after-swap` runs `applyAll(document, window.innerWidth)` and `initThemeSelect()`; `astro:page-load` runs `applyViewport` and `initThemeSelect()`. `data-folio-theme-init` prevents rebinding on persisted DOM while newly swapped menu roots get initialized.
- Independently, `Head.astro`'s inline `bootstrapScript` also runs `applyPrefs` on initial load, `astro:before-swap` (`event.newDocument`), and `astro:after-swap` (`document`), setting `data-folio-prefs-ready="1"` (details in [Chrome state sync](chrome.en.md#reader-layout-gating-and-cross-page-sync)). Even on slow networks where module scripts arrive late or event order interleaves, the incoming document does not flash back to dark or default layout.
- Current `aria-checked` on paper/code options and the code theme label stay in sync across ThemeSelect and ReaderPrefs through a module-level `PREFS_EVENT` listener calling `syncThemeMenus()`.

## Dependencies

- `styles/palette.css`, `styles/code-themes.css`, `styles/layout.css`, and `styles/base.css`.
- `lib/reader-prefs.ts`, `lib/fonts.ts`, `lib/code-themes.ts`, `lib/sliding-indicator.ts`, `lib/popover-manager.ts`, and `lib/locale.ts`.
- `components/kit/SelectDropdown.astro` and `lib/select-dropdown.ts` for ReaderPrefs dropdowns.
- `components/PrefsGroup.astro` and `lib/prefs-accordion.ts` for the collapsible ReaderPrefs groups and summary mirror animation.

## Failure modes

- **Light schemes inheriting dark chrome**: if `gray`, `green`, or `cream` fail to write `html[data-mode="light"]` and derived light variables, scrollbars and inline code surfaces inherit dark values; always go through `applyThemeOnly`/`applyAll` rather than setting `data-theme` alone.
- **Old `finished.finally` stripping a new class**: without the `transitionSeq` check, an aborted transition settling after a newer transition has started removes the newer `theme-transition` class mid-sweep.
- **Duplicate `keydown` or abort listeners**: removing the `kbdBound`/`globalBound` guards stacks another global listener per navigation. Abort listeners should not use `{ once: true }` — they must stay active for the session; the `globalBound` boolean prevents double registration.
- **Broad `animation: none` wildcard on view transitions**: setting `animation: none !important` on all `::view-transition-group(*)` or `::view-transition-old(*)` also kills named title morphs. Restrict `animation: none` to `root` under `html:not(.theme-transition)`.
- **Replacing menu DOM without re-init**: external scripts that replace `[data-folio-theme-select]` without calling `initThemeSelect()` (or clearing `data-folio-theme-init` where needed) leave menus without click or keyboard bindings.
- **Theme flash during View Transitions**: custom swap logic that unwraps `event.swap` without re-applying `data-theme` and `data-mode` reintroduces light/dark flashes between pages.

## Verification

- Switching through `system`, `gray`, `green`, `cream`, and `dark` updates scrollbars, code blocks, inline code surfaces, `meta[name="theme-color"]`, and `html[data-mode]` consistently with the paper scheme.
- In a browser with View Transition support, the theme sweep completes in about 420ms with the diagonal mask expanding from the top right over a stationary old layer. Rapidly clicking another paper option, clicking elsewhere on the page, pressing a key, or starting a client navigation mid-sweep aborts the old sweep cleanly, applies the latest choice, and leaves no stale `theme-transition` class.
- With `prefers-reduced-motion: reduce` enabled, switching paper schemes applies immediately without a wipe; ordinary page navigations have root cross-fade disabled while named elements with `transition:name` still morph smoothly.
- Switching code highlight themes updates colors immediately through CSS variables without a paper wipe; Reset restores the default code theme and typography/layout settings while preserving `folio-theme`.
- Keyboard-only operation can open the ThemeSelect menu, navigate paper and code theme items, select, close with `Escape`, and return focus to the trigger, and can also operate every ReaderPrefs group and slider. Preferences persist across reloads, slow-network swaps, and browser back/forward without theme or layout flashes.
- Hiding columns and choosing `wide` or `full` content width on desktop and tablet never introduces horizontal overflow, and bare SSR HTML never hides sidebars before JS runs.
