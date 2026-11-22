---
title: Markdown 扩展
description: 内置的文件片段嵌入、高亮标记、缩写词解释与点击图片放大插件示例。
tags: [markdown, 插件]
---

## 高亮标记（`remark-marker`）

用双等号包裹重点词句即可渲染语义高亮：==纸与墨的柔和强调在长时间阅读中依然清晰克制==，不会造成刺眼眩光。

## 缩写词提示（`remark-abbreviations`）

将鼠标悬停在 FOLIO 与 WOFF2 上即可查看原生 `<abbr>` 解释提示。

*[FOLIO]: Starlight Folio 纸与墨阅读主题
*[WOFF2]: Web Open Font Format 2 网页压缩字体格式

## 文件片段嵌入（`remark-includes`）

下方 TypeScript 代码片段在构建期从共享样例文件直接嵌入：

<!-- @include: ../../examples/_snippets/sample.ts -->

## 图片点击放大（`rehype-image-zoom`）

点击下方图标即可打开原生 `<dialog>` 居中放大灯箱，按 `Esc` 或点击遮罩关闭：

![Starlight Folio 图标](/favicon.svg)
