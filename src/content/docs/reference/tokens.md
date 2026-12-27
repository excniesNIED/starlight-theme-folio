---
title: Design Tokens
description: Built on a paper-and-ink visual baseline, every colour, radius, easing curve, and control height is exposed as a CSS variable under the --folio- prefix. Override variables rather than selectors.
pubDatetime: 2026-12-27T00:00:00Z
tags: [reference, tokens]
printable: true
---

## Colour

| Variable | Purpose | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | Page background | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | Cards, panels, code background | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | Primary text | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | Secondary text | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | Borders and dividers | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | Links, current item, emphasis | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | Text on the accent colour | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

The four accent schemes switch through `html[data-theme]` and map onto `--sl-color-*`; all three light schemes share `html[data-mode="light"]` to keep scrollbars, nav surfaces, and inline code backgrounds consistently light. Dark mode also defines 8 translucent highlighter tokens (`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`) and high-contrast `::selection` (paired with pastel highlight tints in light mode).

## Radius, easing, and sizing

| Variable | Default | Purpose |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | Inline code, kbd |
| `--folio-radius-sm` | `6px` | Buttons, inputs, menu items |
| `--folio-radius-md` | `8px` | Cards, dropdown panels, tables |
| `--folio-radius-lg` | `12px` | Large cards, answer blocks |
| `--folio-radius-xl` | `16px` | Popover panels and large frames |
| `--folio-radius-full` | `9999px` | Pill badges and circular send buttons |
| `--folio-radius-control` | `8px` | Shared header control radius (ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | Dropdown menu surface radius |
| `--folio-radius-menu-item` | `6px` | Nested dropdown item radius paired with 8px menus |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Open and glider transitions |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Symmetric toggle transitions |
| `--folio-ctrl-h` | `2.25rem` (`1.875rem` on mobile) | Shared header control height |
| `--folio-doc-font-size` | `12pt` | Body font-size step |
| `--folio-doc-line-height` | `2.05` | Default prose line height |
| `--folio-doc-block-gap` | `1.3em` | Paragraph gap step (preset index `5`) |

## Shadow, pill border, and text-link hover tokens

Pills and cards share one set of paper-and-ink shadow tokens defined on `:root` (dark default) and `:root[data-mode="light"]`:

| Variable | Dark default (`:root`) | Light schemes (`:root[data-mode="light"]`) | Purpose |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)` (derived from light-scheme gray scale) | Pill and category-card border color (`CategoryCard` tiles, tag capsules) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | Lightweight pill/button shadow: standalone buttons (`.folio-q-btn`), `ButtonGroup` (`.folio-btn-group`), and category capsules |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)` (inherits the light override) | Alias for card-surface elevation shared by card containers and collapsibles |

`--folio-card-shadow` applies to:

- Kit cards and containers: `.folio-card` (`Card`, `LayerCard`, etc.), link cards (`a.folio-github-card`, `a.folio-bili-card`, and `LinkCard`'s `.sl-link-card`), accordion items `.kit-accordion-item`, card surfaces, and `CategoryCard` / `CategorySubTree` tiles.
- Callouts and folding answers: `.folio-callout` in `styles/callout.css` (alongside Starlight `aside` callouts) and answer blocks in `styles/answers.css`.
- Content lists and navigation cards: row cards in `PostRows.astro`, prev/next pagination `.pagination-links` (`styles/chrome.css`), the related-posts panel `.folio-related__card` (`RelatedPosts.astro`), and the 404 category grid card `.folio-404-cats__grid-card`.
- Inside `ButtonGroup`, each child button's own shadow is explicitly cleared (`box-shadow: none !important`) so only the outer group frame casts `--folio-pill-shadow`.
- **Print removes all shadows**: under `@media print`, `.folio-card`, `.folio-callout`, `.kit-accordion-item`, link cards, answer blocks, `.folio-q-btn` and `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card`, and `.folio-table-box` table wrappers all force `box-shadow: none !important`.

Plain-text link hover convention (`styles/chrome.css`): text navigation and TOC links on `:hover` receive the accent ink `color: var(--sl-color-text-accent)` plus a dashed underline `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` with a `transparent` background.

- Covered selectors: `.folio-site-nav a`, `.sidebar-content a`, non-active `.folio-toc-item` and `.folio-htoc-list a`, `a.folio-footer-link`, and `a.folio-footer-brand`.
- Card-style links (related posts `.folio-related__link`, 404 category links `.folio-404-cats__link`) apply that same dashed underline (4px offset) only to the inner text span `.folio-related__name` / `.folio-404-cats__name`, never to the outer card box.
- **Exclusions**: current-page links (`[aria-current="page"]` or `.current`), active TOC items (`[data-folio-active="true"]` / `[aria-current="true"]`), buttons and icon buttons, pills/badges, and inline icon links never receive this plain-text hover treatment. Customize by overriding color tokens such as `--folio-accent` rather than breaking the shared dashed style or 4px offset.

## Illustration

| Variable | Default | Purpose |
| --- | --- | --- |
| `--art-field` | card accent family | Full-bleed colour field, darkened 8–12 lightness points in dark mode |
| `--art-carrier` | `#faf9f5` | Ivory carrier shape (55–80% of canvas area) |
| `--art-ink` | `#141413` | Near-black strokes and solid dots |

Illustrations follow a three-layer geometric convention: a full-bleed `--art-field` backdrop, an ivory `--art-carrier` shape, and near-black `--art-ink` linework built strictly from `path`, `rect`, and `circle` primitives across three stroke weights, with all fills/strokes bound to `var(--art-*)` so dark mode adapts automatically.

## Fonts

| Variable | Purpose |
| --- | --- |
| `--folio-font-cjk` | Active Chinese stack |
| `--folio-font-latin` | Active Western stack (strict Latin `unicode-range` isolation, no generic family keyword) |
| `--folio-font-mono` | Monospace stack, fixed for code and kbd |
| `--sl-font` | Combined result: `var(--folio-font-latin), var(--folio-font-cjk), generic fallback` |
| `--folio-print-font-body` | Print shell body typography role (derived from active font preferences) |
| `--folio-print-font-heading` | Print shell heading typography role |
| `--folio-print-font-ui` | Print shell toolbar, controls, and metadata UI font role |
| `--folio-print-font-mono` | Print shell code block and `<kbd>` monospace role |

## State attributes

| Attribute | Values | Effect |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Selects the palette |
| `html[data-mode]` | `light` / `dark` | Derived semantics; components must not hardcode |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Column layout |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | Title and cover banner visibility |
| `html[data-folio-width]` | `wide` / `full` | Content width |
| `html[data-folio-columns]` | `left right` / `left` / `right` / empty | Currently visible side columns |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / empty | Hidden columns reserving grid space |
| `html[data-folio-drawer]` | `yes` | Enables native desktop popover drawer when sidebar is hidden |
| `html[data-folio-mobile-nav]` | `open` | Mobile (`<50rem`) drawer open state (bypasses iOS Safari Popover quirks) |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | Prose 3-state table display mode (default `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | Chinese font, 12 choices (default `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | Western font, 8 choices (default `mono`) |
| `html.answers-hidden` | boolean class | Hides answer bodies |
| `html.folio-sidebar-collapsed` | boolean class | Desktop sidebar collapsed state |

## Storage keys

| Key | Values | Purpose |
| --- | --- | --- |
| `folio-theme` | same as `data-theme`, plus `system` | Theme choice |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | Column layout |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | Header area visibility |
| `folio-reader-width` | `default` / `wide` / `full` | Content width |
| `folio-reader-font` | `0`–`9` | Font-size preset index |
| `folio-reader-gap` | `0`–`9` | Paragraph gap preset index (default `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | Table display mode (fit & wrap / stretch / horizontal scroll) |
| `folio-font-cjk` | font id | Chinese font choice |
| `folio-font-latin` | font id | Western font choice |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | Default answer state |
| `folio-print-auto-mcq` | `0` / `1` | Automatic objective-question table grouping |
| `folio-print-table-pairs` | `1`–`5` | Side-by-side table column pairs |
| `folio-print-img-size` | `compact` / `auto` / `full` | 3-tier print image sizing preference |
| `folio-sidebar-collapsed` | `0` / `1` | Sidebar collapsed preference |
| `folio-toc-folded` | `0` / `1` | Right-column TOC folded preference |
| `folio-search-back` | URL (`sessionStorage`) | Header search returns to the last result |
| `folio-lang` | locale code (e.g. `en` / `zh`) | Language preference (written only on explicit choice) |
| `umami.disabled` | `"1"` | Opts out of both footer Umami tracking scripts and share-API requests |

Key names are a public contract once released; renaming requires a migration note.
