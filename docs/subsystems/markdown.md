# Markdown 扩展

> 状态：已定。四个扩展插件按需开关，外加图片属性、图注公式、Mermaid 与两个 Expressive Code 官方插件。

[English](markdown.en.md) | 中文

## 职责

- **片段复用（`includes`）**：解析 `<!-- @include: ./path/to/file.ts{10-25} -->` 与 `#region name` 命名区块，在构建期展开为文本或代码围栏。
- **行内高亮（`marker`）**：将 `==高亮文本==` 与 `==高亮文本=={.info|.tip|.caution|.danger}` 转换为带语义类名的 `<mark class="folio-mark ...">` 元素。
- **术语缩写（`abbreviations`）**：解析定义行 `*[SSR]: 服务端渲染`，在正文中自动把匹配词包裹为 `<abbr title="...">`（跳过代码与链接）。
- **图片放大（`imageZoom`）**：为正文图片标记可放大属性并修补 flex 拉伸问题，配合轻量客户端灯箱实现点击放大与 `Esc` 关闭。
- **超大文档与数学插件**：`rehype-image-attrs` 注入 `decoding="async"` 与次图起 `loading="lazy"`；`rehype-figure-math` 渲染 `<figcaption>` 与 `<svg><text>` 内的 `$...$` 公式；`remark-mermaid` 转换 Mermaid 代码块。
- **Expressive Code 插件**：接入官方 `@expressive-code/plugin-line-numbers` 与 `@expressive-code/plugin-collapsible-sections`。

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
  },
});
```

- 每个插件均可在 `markdown` 选项中单独设为 `false` 关闭；插件通过 Astro 集成追加到站点现有 `markdown.remarkPlugins` / `rehypePlugins`，不覆盖用户自定义插件。
- `remark-includes` 仅允许读取站点根目录内的相对路径，禁止路径穿越项目根之外。
- 四个扩展插件均为本仓独立 MIT 实现，不携带未授权第三方源码。

## 依赖

- `remark-directive`、`hast-util-from-html`、`hast-util-to-html`、`katex`、`rehype-katex`、`remark-math`、`mermaid`。
- `@expressive-code/plugin-line-numbers`、`@expressive-code/plugin-collapsible-sections`。

## 失败模式

- **`@include` 目标缺失或越界**：构建期报错提示具体源文件路径与目标路径，防止输出空白片段。
- **`==` 误命中公式或代码**：`remark-marker` 必须跳过围栏代码、行内代码与数学节点。
- **KaTeX 管线顺序**：`rehype-figure-math` 必须排在 `rehype-katex` 之前，否则 `<figcaption>` 内转换出的数学占位节点不会被 KaTeX 渲染。

## 验收

- 演示站 `/examples/markdown` 与 `/examples/math` 覆盖整文件 / 行号切片 / `#region` 引入、五档高亮、自动缩写、图片点击放大与图注公式。
- 关闭任意单项后对应语法保持原样，不影响其余插件运行。
