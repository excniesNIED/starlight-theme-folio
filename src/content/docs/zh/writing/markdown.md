---
title: Markdown 与语法
description: GFM 基础与 Folio 构建期扩展：八色荧光高亮、缩写词、@include 片段嵌入、图片点击放大与含公式的图注。
pubDatetime: 2026-12-27T00:00:00Z
tags: [写作, markdown]
printable: true
---

每个 Folio 页面都是标准 Markdown 或 MDX。GFM 表格、任务列表、删除线与脚注开箱即用，另有十个构建期插件提供高亮、缩写词、文件嵌入、图片放大与含公式的图注。各扩展在 `markdown` 选项下独立开关，可以逐项启用。

## GFM 基础

任务列表、删除线、脚注与自动链接无需任何配置：

- [x] 拟好页面大纲
- [ ] 补一个活示例

把 ~~旧写法~~ 换成当前写法，引用来源[^gfm]，或直接粘贴裸链接，例如 https://docs.example.com。

[^gfm]: 脚注会汇总到页面末尾。

语法示例：

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## 八色荧光高亮

用双等号包裹词句即可画出荧光笔标记。裸写法默认橙色；尾随 `{.颜色}` 可选八种色相，语义别名映射到同一套调色板：==默认橙色==、==荧光黄=={.yellow}、==信息 / 蓝=={.info}、==青色=={.cyan}、==提示 / 绿=={.tip}、==备注 / 紫=={.note}、==警告 / 红=={.danger} 与 ==主题色=={.accent}。

别名解析为 `info` → 蓝、`tip` → 绿、`note` → 紫、`caution` / `warn` → 橙、`danger` → 红。标记跨行自动克隆装饰，并在打印时切换为纸面柔和色。插件会跳过行内代码、围栏代码与数学节点，因此公式里的 `==` 保持原样。设 `markdown.marker: false` 可关闭。

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## 定义缩写词

将鼠标悬停在 FOLIO 或 WOFF2 上，即可查看原生 HTML `<abbr>` 提示。在页面任意位置写一行定义，插件就会自动把正文中匹配的词包裹起来，而行内代码与链接文字不受影响。用 `markdown.abbreviations` 开关。

*[FOLIO]: Starlight Folio 纸与墨阅读主题
*[WOFF2]: Web Open Font Format 2 网页压缩字体格式

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## 用 @include 复用文件

`@include` 注释在构建期展开为目标文件的内容。下方片段从相对本页的 `./_snippets/sample.ts` 引入：

<!-- @include: ./_snippets/sample.ts -->

支持三种形式：整文件、用 `{10-25}` 截取行区间（任一边界可省略）、以及用 `#region` 命名区块（目标文件中以 `#region` / `#endregion` 标记界定）。带代码扩展名的文件会渲染为该语言的高亮围栏；`.md`、`.mdx`、`.txt` 则展开为正文。路径严格限定在项目根目录内，越界即报错。用 `markdown.includes` 开关。

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## 图片放大与图注

点击下方图片即可打开原生 `<dialog>` 灯箱，按 `Esc` 或点击遮罩关闭。正文图片自动获得放大能力，但会跳过链接内的图片、装饰性图标、不超过 32 px 的超小行内图标，以及标记了 `data-no-zoom` 的图片。

![Starlight Folio 图标](/favicon.svg)

需要带编号的图注时，写一个 `<figure>` 块。`figureMath` 插件会渲染 `<figcaption>` 内的 `$...$`，让公式与说明文字随图片一起排版：

<figure>
  <img src="/favicon.svg" alt="Starlight Folio 图标" width="96" height="96" />
  <figcaption>图 1. Folio 图标；欧拉恒等式 $e^{i\pi} + 1 = 0$ 可在图注中渲染。</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## 注意

- `@include` 目标缺失或越界会让构建失败，并同时给出源文件与目标路径；绝不会静默输出空片段。
- 行内代码、围栏与数学节点里的 `==` 永远不会被当作高亮，不要指望在那里出现标记。
- 缩写匹配会跳过代码与链接，且定义只对正文中的整词匹配生效。
- 关闭单个插件（`markdown.<name>: false`）只会让其语法保持纯文本，不影响其余插件。
- 链接内的图片按设计不可放大；其他图片可用 `data-no-zoom` 单独退出。

## 下一步

- 用智能列宽与富单元格构建 [表格](/zh/writing/tables/)。
- 为 [代码块](/zh/writing/code-blocks/) 换上十二套零 JS 主题与分裂复制。
- 用原生 MathML 与 Mermaid 编写 [公式与图表](/zh/writing/math/)。
- 浏览 [Kit 组件](/zh/components/) 了解 MDX 容器与卡片。
