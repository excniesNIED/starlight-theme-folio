# Design tokens

> Every colour, radius, and control height is exposed as a CSS variable under the `--folio-` prefix. Override variables rather than selectors.

English | [中文](tokens.md)

## Colour

| Variable | Purpose |
| --- | --- |
| `--folio-canvas` | Page background |
| `--folio-surface` | Cards, panels, code background |
| `--folio-fg` | Primary text |
| `--folio-muted` | Secondary text |
| `--folio-border` | Borders and dividers |
| `--folio-accent` | Links, current item, emphasis |
| `--folio-accent-fg` | Text on the accent colour |

The four accent schemes switch through `html[data-theme]`; no extra variable names.

## Radius and sizing

| Variable | Default | Purpose |
| --- | --- | --- |
| `--folio-radius-xs` | 4px | Inline code, kbd |
| `--folio-radius-sm` | 6px | Buttons, inputs, menu items |
| `--folio-radius-md` | 8px | Cards, dropdown panels, tables |
| `--folio-radius-lg` | 12px | Large cards, answer blocks |
| `--folio-radius-full` | 9999px | Pills, icon buttons |
| `--folio-ctrl-h` | 2.25rem (1.875rem on mobile) | Shared header control height |
| `--folio-doc-font-size` | 12pt | Body font-size step |
| `--folio-doc-block-gap` | 0.85em | Paragraph gap step |

## Illustration

| Variable | Purpose |
| --- | --- |
| `--art-field` | Full-bleed colour field, darkened one step in dark mode |
| `--art-carrier` | Ivory carrier shape |
| `--art-ink` | Near-black strokes and solid dots |

## Fonts

| Variable | Purpose |
| --- | --- |
| `--folio-font-cjk` | Active Chinese stack |
| `--folio-font-latin` | Active Western stack |
| `--folio-font-mono` | Monospace stack, fixed for code and kbd |
| `--sl-font` | Combined result: `latin, cjk, generic fallback` |

## State attributes

| Attribute | Values | Effect |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Selects the palette |
| `html[data-mode]` | `light` / `dark` | Derived semantics; components must not hardcode |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Column layout |
| `html[data-folio-width]` | `wide` / `full` | Content width |
| `html[data-folio-font-cjk]` | Font id (`song` / `zhi-song` / `hei` / `maple-cn` / `wen-kai`) | Chinese font |
| `html[data-folio-font-latin]` | Font id (`serif` / `sans` / `mono`) | Western font |
| `html.answers-hidden` | boolean class | Hides answer bodies |

## Storage keys

| Key | Values | Purpose |
| --- | --- | --- |
| `folio-theme` | same as `data-theme`, plus `system` | Theme choice |
| `folio-reader-*` | step index | Font size, spacing, width, layout |
| `folio-font-cjk` | font id | Chinese font choice |
| `folio-font-latin` | font id | Western font choice |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | Default answer state |
| `folio-search-back` | URL | Header search returns to the last result |
| `folio-lang` | `en` / `zh` | Language preference (written only on explicit choice) |

Key names are a public contract once released; renaming requires a migration note.
