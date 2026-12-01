---
title: 公式与图表
description: 零 JS 原生 MathML 与内置 Latin Modern Math WOFF2 公式排版，以及支持缩放、平移、全屏的 Mermaid 图表。
pubDatetime: 2026-11-27T00:00:00Z
tags: [公式, mathml, mermaid]
printable: true
---

## 行内与块级公式（原生 MathML + Latin Modern Math）

默认模式（`perf.katexOutput: "mathml"`）下，Folio 将 LaTeX 公式编译为浏览器原生 MathML，并仅在含公式的页面按需加载轻量 `mathml.css` 与内置 `Latin Modern Math` WOFF2 字体，彻底省去 `katex.min.css` 与字体包开销。行内公式如欧拉恒等式 $e^{i\pi} + 1 = 0$，块级高斯积分如下：

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## 交互式 Mermaid 图表

Mermaid 渲染引擎仅在页面检测到图表容器时按需动态加载，自动适配四档主题配色，并提供放大、缩小、适应宽度、复位、全屏与复制源码工具栏：

```mermaid
flowchart LR
  A["Markdown / MDX"] --> B["Folio 插件管线"]
  B --> C["KaTeX + Mermaid"]
  B --> D["Starlight 静态产物"]
  D --> E["屏幕沉浸阅读"]
  D --> F["白纸黑字 PDF 打印"]
```
