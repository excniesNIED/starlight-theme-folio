---
title: Math & Diagrams
description: Zero-JS native MathML formulas with bundled Latin Modern Math WOFF2 and interactive pan/zoom Mermaid diagrams.
pubDatetime: 2026-11-27T00:00:00Z
tags: [math, mathml, mermaid]
printable: true
---

## Inline and display math (0-JS MathML + Latin Modern Math)

By default (`perf.katexOutput: "mathml"`), Folio compiles LaTeX equations into native browser MathML styled with the bundled `Latin Modern Math` WOFF2 font—loaded only on pages that contain equations, with zero `katex.min.css` overhead. For example, Euler's identity $e^{i\pi} + 1 = 0$ renders inline, and Gaussian integration renders as a display block:

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## Interactive Mermaid diagrams

Mermaid loads lazily only when a diagram is present, automatically adapts its palette to all four Folio themes, and includes zoom, fit, reset, fullscreen, and copy controls:

```mermaid
flowchart LR
  A["Markdown / MDX"] --> B["Folio Plugins"]
  B --> C["KaTeX + Mermaid"]
  B --> D["Starlight Static HTML"]
  D --> E["Screen Reading"]
  D --> F["White-Paper Print PDF"]
```
