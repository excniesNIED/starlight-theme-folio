---
title: Math & Diagrams
description: On-demand KaTeX stylesheet loading and interactive pan/zoom Mermaid diagrams.
tags: [math, mermaid]
printable: true
---

## Inline and display math (KaTeX)

KaTeX CSS is injected only on pages that contain equations. For example, Euler's identity $e^{i\pi} + 1 = 0$ renders inline, and Gaussian integration renders as a display block:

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
