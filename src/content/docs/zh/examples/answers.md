---
title: 折叠答案
description: 顶栏三态开关、逐题折叠展开与文末参考答案汇总示例。
pubDatetime: 2026-11-26T00:00:00Z
tags: [答案, 刷题]
printable: true
---

点击顶栏右上角的**全部答案**分裂按钮，可在**收起**、**展开**、**隐藏**三态间快速切换；也可以在**阅读设置**中选择**汇总**模式，把所有参考答案汇总到文末。

### 题目 1（单选题）

Starlight Folio 推荐在 `astro.config.mjs` 中将 `scopedStyleStrategy` 设置为哪一项？

- A. `attribute`
- B. `class`
- C. `where`
- D. `shadow`

<details data-answer>
<summary>查看答案</summary>

**C**。设置 `scopedStyleStrategy: "where"` 可让 Astro 局部样式保持零特异性，并避免在超长文档中注入大量属性选择器。

</details>

### 题目 2（单选题）

Folio 在 `<html>` 上通过哪一个属性驱动浅色与深色代码高亮切换？

- A. `data-scheme`
- B. `data-mode`
- C. `data-color`
- D. `data-contrast`

<details data-answer>
<summary>查看答案</summary>

**B**。Folio 同时写入 `data-theme`（`gray | green | cream | dark`）与 `data-mode`（`light | dark`），让三档浅色配色都能统一继承浅色派生令牌与浅色代码主题。

</details>

### 题目 3（判断题）

深色模式下打开打印导出，导出的 PDF 会保留深色背景底色。

<details data-answer>
<summary>查看答案</summary>

**错误**。屏幕预览外围壳会跟随当前主题配色，而 `@media print` 强制白底黑字，确保导出 PDF 始终适合纸面打印。

</details>
