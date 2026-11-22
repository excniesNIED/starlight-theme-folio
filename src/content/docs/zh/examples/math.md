---
title: 公式与图表
description: 按需加载 KaTeX 样式表与交互式缩放、平移、全屏 Mermaid 图表示例。
tags: [公式, mermaid]
printable: true
---

## 行内与块级公式（KaTeX）

KaTeX 样式仅在含公式的页面按需注入。行内公式如欧拉恒等式 $e^{i\pi} + 1 = 0$，块级高斯积分如下：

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
