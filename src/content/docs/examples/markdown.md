---
title: Markdown Extensions
description: Clean-room remark and rehype plugins for file includes, 8-color highlights, abbreviations, and image zoom.
pubDatetime: 2026-11-26T00:00:00Z
tags: [markdown, plugins]
---

## 8-Color Highlights (`remark-marker`)

Wrap phrases in double equals to render highlighter marks across 8 colors plus semantic aliases:
==default orange highlight==, ==yellow=={.yellow}, ==info / blue=={.info}, ==cyan=={.cyan}, ==tip / green=={.tip}, ==note / purple=={.note}, ==danger / red=={.danger}, and ==accent=={.accent}—all calibrated for calm dark/light readability and paper-safe print.

## Smart Tables (`rehype-table-layout`)

Open **Reading settings → Table display** to toggle between **Fit & wrap**, **Stretch**, and **Scroll** on the table below:

| Subsystem | Config Key | Default | Notes / Behavior |
| --- | --- | --- | --- |
| Highlighter | `markdown.marker` | `true` | 8 hues + semantic aliases (`note` → purple), print-safe tints |
| Smart Tables | `markdown.tableLayout` | `true` | Auto-wraps in `.folio-table-wrap` with `<wbr>` hints and fit/fixed/dense classes |
| Math Rendering | `perf.katexOutput` | `"mathml"` | Native MathML + bundled Latin Modern Math WOFF2 (0 KaTeX CSS overhead) |
| Print Images | `print` | `false` | Eagerly promotes lazy images before `window.print()` with 3-tier sizing |

## Abbreviations (`remark-abbreviations`)

Hover over FOLIO and WOFF2 to inspect their native HTML `<abbr>` tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts

## File includes (`remark-includes`)

The TypeScript snippet below is included at build time from `./_snippets/sample.ts`:

<!-- @include: ./_snippets/sample.ts -->

## Click-to-zoom images (`rehype-image-zoom`)

Click the badge image below to open the native `<dialog>` lightbox; press `Esc` or click the backdrop to close:

![Starlight Folio mark](/favicon.svg)
