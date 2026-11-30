# ThemeSelect and reader settings

> Status: finalized. Splits the `ThemeSelect` dropdown menu and the `ReaderPrefs` settings popover on top of the shared `lib/reader-prefs.ts` state engine.

English | [中文](theme-select.md)

## Responsibilities

- **ThemeSelect**: override Starlight's `ThemeSelect` with a custom menu (`system` always first, remaining entries controlled by `accents`) plus an expandable Code Theme section offering 12 zero-JS Shiki themes (defaulting to the palette-aligned `folio` theme plus 11 curated presets switched purely via CSS custom properties).
- **ReaderPrefs**: render the reading-settings popover when `prefs: true`, exposing layout, content width, header visibility, 3-state table display, CJK/Latin font selectors, code highlight theme, font-size and block-gap sliders, and optional answer/print controls; all popovers coordinate via `lib/popover-manager.ts` with smooth position/size transitions.
- **ThemeProvider**: empty override preventing Starlight's native `light | dark` inline script from clobbering the four-scheme theme attribute.
- **State sync**: `lib/reader-prefs.ts` acts as the single source of truth across pre-paint bootstrap, `astro:before-swap` View Transitions, viewport resizes, and the print shell.

## Public contract

### ThemeSelect menu contract

- Trigger: `button[aria-haspopup="menu"][aria-expanded]`, matching `--folio-ctrl-h` and `--folio-radius-control` (8px radius).
- Menu: `ul[role="menu"]` (8px radius, 1px border) with `button[role="menuitemradio"][aria-checked]` items showing a 14px color swatch on the left and sharing the `.folio-menu-option` active indicator (2.5px left accent rail + soft accent tint, no checkmarks) with the language and font dropdowns.
- Keyboard: `ArrowUp` / `ArrowDown` / `Home` / `End` move focus, `Enter` / `Space` select, and `Escape` or outside click closes the menu.
- State: `folio-theme` stores `system | gray | green | cream | dark`; `system` resolves via `prefers-color-scheme` to `gray` (light) or `dark` (dark) and listens for live changes; writes both `html[data-theme]` and `html[data-mode]` (`light | dark`).
- Transition: uses a diagonal View Transition wipe when supported and switches immediately under `prefers-reduced-motion`.

### ReaderPrefs panel contract

- Sections: layout (`all | no-toc | no-nav | clean`, guarded by `data-has-sidebar` on non-sidebar pages), content width (`default | wide | full`, gated by breakpoint and layout), header area (`show-all | hide-title | hide-cover | hide-both`), table display (`wrap` fit & wrap / `full` stretch / `scroll` horizontal scroll), fonts (custom Folio `listbox` dropdowns for CJK and Latin—zero native `<select>` elements), font size (10 presets `8pt`–`20pt`), and block gap (10 presets `0.25em`–`2.5em`, default index `5` = `1.3em`); when `answers` is enabled, adds default answer mode and appendix table controls.
- Unified event: dispatches `folio:prefs-changed` so TOC, sliding tab indicators, and answer appendices stay synchronized.
- Reset clears layout, table display, typography, font, and answer preferences back to defaults (also emitting the `answers` sync event).

## Dependencies

- `styles/palette.css`, `styles/layout.css`, `lib/reader-prefs.ts`, `lib/fonts.ts`, and `lib/sliding-indicator.ts`.

## Failure modes

- **Light schemes inheriting dark chrome**: if `gray`, `green`, or `cream` fail to write `html[data-mode="light"]` and Starlight light-mode derived variables, scrollbars and inline code backgrounds fall back to dark styling.
- **Theme flash during View Transitions**: omitting the `astro:before-swap` `event.swap` wrapper causes `data-theme` / `data-mode` flashes across navigations.

## Verification

- Switching through all five entries (`system`, `gray`, `green`, `cream`, `dark`) updates scrollbars, code blocks, inline code surfaces, and system-preference tracking cleanly.
- Full keyboard navigation works for both the theme menu and reader settings, and preferences persist across reloads and page transitions.
- Enabling `wide` or `full` content width on desktop and tablet never introduces horizontal overflow.
