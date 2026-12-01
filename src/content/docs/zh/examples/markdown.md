---
title: Markdown 扩展
description: 内置的文件片段嵌入、八色高亮标记、缩写词解释与点击图片放大插件示例。
pubDatetime: 2026-11-26T00:00:00Z
tags: [markdown, 插件]
---

## 八色荧光高亮（`remark-marker`）

用双等号包裹重点词句即可渲染八色荧光笔标记及语义别名：
==默认橙色高亮==、==荧光黄=={.yellow}、==信息 / 蓝=={.info}、==青色=={.cyan}、==提示 / 绿=={.tip}、==备注 / 紫=={.note}、==警告 / 红=={.danger} 与 ==主题色=={.accent}，均针对深浅四套主题与白纸打印做了对比度校准。

## 智能表格排版（`rehype-table-layout`）

点击右上角**阅读设置 → 表格显示**，可在下方表格实时切换**自适应**、**拉伸铺满**与**左右滑动**三种模式：

| 子系统 | 配置项 | 默认值 | 行为说明 |
| --- | --- | --- | --- |
| 八色高亮 | `markdown.marker` | `true` | 支持八色与语义别名（`note` 映射紫色），打印自动转为纸面柔和色 |
| 智能表格 | `markdown.tableLayout` | `true` | 自动包裹 `.folio-table-wrap`、注入 `<wbr>` 软断点与分档样式 |
| 数学公式 | `perf.katexOutput` | `"mathml"` | 默认原生 MathML + 内置 Latin Modern Math 字体（零 KaTeX CSS 开销） |
| 打印图片 | `print` | `false` | 打印前自动提升懒加载图片并支持紧凑 / 适中 / 原宽三档图幅 |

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
