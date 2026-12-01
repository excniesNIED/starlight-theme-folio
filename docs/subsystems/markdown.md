# Markdown 扩展

> 状态：已定。九个扩展插件按需开关，外加图片属性、CelestPlume 提示框、12 套零 JS Shiki 代码主题与 Expressive Code 分裂复制插件。

[English](markdown.en.md) | 中文

## 职责

- **片段复用（`includes`）**：解析 `<!-- @include: ./path/to/file.ts{10-25} -->` 与 `#region name` 命名区块，在构建期展开为文本或代码围栏。
- **八色荧光高亮（`marker`）**：将 `==高亮文本==` 与 `==高亮文本=={.yellow|.orange|.blue|.cyan|.green|.purple|.red|.accent}` 及语义别名（`info` → `blue`、`tip` → `green`、`note` → `purple`、`caution`/`warn` → `orange`、`danger` → `red`，裸写法默认 `orange`）转换为 `<mark class="folio-mark folio-mark--*">`，跨行自动 `box-decoration-break: clone` 并配套纸面友好的打印色。
- **术语缩写（`abbreviations`）**：解析定义行 `*[SSR]: 服务端渲染`，在正文中自动把匹配词包裹为 `<abbr title="...">`（跳过代码与链接）。
- **图片放大（`imageZoom`）**：为正文图片标记可放大属性并修补 flex 拉伸问题，配合轻量客户端灯箱实现点击放大与 `Esc` 关闭。
- **智能表格排版（`tableLayout`）与块级表格 DSL（`richTable`）**：`rehype-table-layout` 将 Markdown 表格包裹为 `.folio-table-wrap`，依据列数与表头/单元格估算宽度自动打标 `.folio-table--fit`、`.folio-table--fixed`、`.folio-table--dense`、`.folio-th--wrap` 并注入 `<wbr>` 软断点（兼容 `rowspan` 合并行）；`remark-table` 将 ```` ```table ```` 围栏编译为纯 HAST 富内容网格表格（`.md` / `.mdx` 通用），单元格内支持完整块级 Markdown、公式与代码。
- **思维导图围栏（`mindmap`）**：`remark-mindmap` 将 ```` ```mindmap ```` 围栏编译为纯 HAST 占位容器，导图数据在内存暂存并按需由 dev 中间件或构建产物 `/mindmap-data/*.json` 提供，零 `public/` 污染且兼容 `.md` / `.mdx`。
- **超大文档与数学插件**：`rehype-image-attrs` 注入 `decoding="async"` 与次图起 `loading="lazy"`；`rehype-figure-math` 渲染 `<figcaption>` 与 `<svg><text>` 内的 `$...$` 公式；`remark-mermaid` 转换 Mermaid 代码块并在隐藏标签页切换时响应 `folio:container-reveal` 自动重渲染。
- **提示框与代码高亮**：通过 `styles/callout.css` 统一 Starlight `aside` 与 `<Callout>` 风格；通过语义化 Shiki 主题和 `styles/code-themes.css` 提供 12 套零 JS 切换代码主题，并配合 `@expressive-code/plugin-line-numbers`、`@expressive-code/plugin-collapsible-sections` 与分裂复制按钮（带格式 Word/RTF 与纯文本模式）。

## 对外契约

```ts
folio({
  markdown: {
    includes: true,
    marker: true,
    abbreviations: true,
    imageZoom: true,
    figureMath: true,
    mermaid: true,
    mindmap: true,
    tableLayout: true,
    richTable: true,
  },
});
```

- 每个插件均可在 `markdown` 选项中单独设为 `false` 关闭；插件通过 Astro 集成追加到站点现有 `markdown.remarkPlugins` / `rehypePlugins`，不覆盖用户自定义插件。
- `remark-includes` 仅允许读取站点根目录内的相对路径，禁止路径穿越项目根之外。
- 所有扩展插件均为本仓独立 MIT 实现，不携带未授权第三方源码。

## 依赖

- `remark-directive`、`hast-util-from-html`、`hast-util-to-html`、`katex`、`rehype-katex`、`remark-math`、`mermaid`。
- `@expressive-code/plugin-line-numbers`、`@expressive-code/plugin-collapsible-sections`。

## 失败模式

- **`@include` 目标缺失或越界**：构建期报错提示具体源文件路径与目标路径，防止输出空白片段。
- **`==` 误命中公式或代码**：`remark-marker` 必须跳过围栏代码、行内代码与数学节点。
- **KaTeX 与表格管线顺序**：`rehype-figure-math` 与 `rehype-table-layout` 必须排在 `rehype-katex` 之前，否则 `<figcaption>` 内公式不会被渲染，或表格宽度估算被 KaTeX 展开后的 DOM 干扰。

## 验收

- 演示站 `/examples/markdown` 与 `/examples/math` 覆盖整文件 / 行号切片 / `#region` 引入、八色高亮、CelestPlume 提示框、智能表格三态切换、自动缩写、图片点击放大与图注公式。
- 关闭任意单项后对应语法保持原样，不影响其余插件运行。
