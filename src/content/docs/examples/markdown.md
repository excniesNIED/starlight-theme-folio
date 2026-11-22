---
title: Markdown Extensions
description: Clean-room remark and rehype plugins for file includes, highlights, abbreviations, and image zoom.
tags: [markdown, plugins]
---

## Highlights (`remark-marker`)

Wrap phrases in double equals to render semantic highlights: ==warm paper ink stays calm under long study sessions== without harsh neon glare.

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
