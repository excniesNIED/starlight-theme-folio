---
title: Markdown & Syntax
description: "GFM basics plus Folio's build-time extensions: eight-color highlights, abbreviations, @include snippets, click-to-zoom images, and math-aware figure captions."
pubDatetime: 2026-12-27T00:00:00Z
tags: [writing, markdown]
printable: true
---

Every Folio page is standard Markdown or MDX. GFM tables, task lists, strikethrough, and footnotes work out of the box, and ten build-time plugins add highlights, abbreviations, file includes, image zoom, and math-aware captions. Each extension toggles independently under the `markdown` option, so you can adopt them one at a time.

## GFM basics

Task lists, strikethrough, footnotes, and autolinks render with no configuration:

- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.

The source of the demo above:

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## Highlight text in eight colors

Wrap a phrase in double equals to draw a highlighter mark. The bare form defaults to orange; a trailing `{.color}` picks any of eight hues, and semantic aliases map to the same palette: ==default orange==, ==yellow=={.yellow}, ==blue / info=={.info}, ==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note}, ==red / danger=={.danger}, and ==accent=={.accent}.

Aliases resolve as `info` → blue, `tip` → green, `note` → purple, `caution` / `warn` → orange, and `danger` → red. Marks clone their decoration across line breaks and switch to paper-safe tints in print. The plugin skips inline code, fenced code, and math nodes, so `==` inside a formula stays literal. Set `markdown.marker: false` to disable it.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## Define abbreviations

Hover FOLIO or WOFF2 to inspect their native HTML `<abbr>` tooltips. A definition line anywhere in the page teaches the plugin the expansion; every matching word in prose is wrapped automatically, while code spans and link text are left alone. Toggle with `markdown.abbreviations`.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## Reuse files with @include

An `@include` comment expands at build time into the target file's contents. The snippet below is pulled from `./_snippets/sample.ts` relative to this page:

<!-- @include: ./_snippets/sample.ts -->

Three forms are supported: the whole file, a line slice with `{10-25}` (either bound may be omitted), and a named `#region` block delimited by `#region` / `#endregion` markers in the target. Files with a code extension become a highlighted fence in that language; `.md`, `.mdx`, and `.txt` expand as prose. Paths resolve strictly inside the project root; traversal outside it throws. Toggle with `markdown.includes`.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## Zoom images and caption figures

Click the image below to open the native `<dialog>` lightbox; press `Esc` or click the backdrop to close. Zoom applies to prose images automatically and skips linked images, decorative icons, tiny inline icons (32 px or smaller), and anything marked `data-no-zoom`.

![Starlight Folio mark](/favicon.svg)

For a numbered caption, write a `<figure>` block. The `figureMath` plugin renders `$...$` inside `<figcaption>`, so formulas and labels typeset alongside the image:

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## Pitfalls

- A missing or out-of-root `@include` target fails the build with both the source and target paths; it never emits an empty fragment silently.
- `==` inside inline code, fences, or math is never treated as a highlight; do not expect marks there.
- Abbreviation matching skips code and links, and a definition only fires on whole-word matches in prose.
- Disabling one plugin (`markdown.<name>: false`) leaves its syntax as plain text without affecting the others.
- Images inside links are not zoomable by design; add `data-no-zoom` to opt out any other image.

## Next steps

- Build [tables](/writing/tables/) with smart column widths and rich cells.
- Style [code blocks](/writing/code-blocks/) with twelve zero-JS themes and split copy.
- Write [math and diagrams](/writing/math/) with native MathML and Mermaid.
- Browse the [Kit components](/components/) for MDX containers and cards.
