# Markdown 扩展

> 状态：已定。十个扩展插件按需开关，外加图片属性、卡片网格自动分组、CelestPlume 提示框、12 套零 JS Shiki 代码主题与 Expressive Code 分裂复制插件。

[English](markdown.en.md) | 中文

## 职责

- **片段复用（`includes`）**：解析 `<!-- @include: ./path/to/file.ts{10-25} -->` 与 `#region name` 命名区块，在构建期展开为文本或代码围栏。
- **八色荧光高亮（`marker`）**：将 `==高亮文本==` 与 `==高亮文本=={.yellow|.orange|.blue|.cyan|.green|.purple|.red|.accent}` 及语义别名（`info` → `blue`、`tip` → `green`、`note` → `purple`、`caution`/`warn` → `orange`、`danger` → `red`，裸写法默认 `orange`）转换为 `<mark class="folio-mark folio-mark--*">`，跨行自动 `box-decoration-break: clone` 并配套纸面友好的打印色。
- **术语缩写（`abbreviations`）**：解析定义行 `*[SSR]: 服务端渲染`，在正文中自动把匹配词包裹为 `<abbr title="...">`（跳过代码与链接）。
- **图片放大（`imageZoom`）**：为正文图片标记可放大属性并修补 flex 拉伸问题，配合轻量客户端灯箱实现点击放大与 `Esc` 关闭。
- **智能表格排版（`tableLayout`）与块级表格 DSL（`richTable`）**：`rehype-table-layout` 将正文 Markdown 表格包裹为 `.folio-table-box > .folio-table-wrap`，将 `<RichTable>`、`` ```table `` 围栏与带 `data-*` 属性的原生表格统一为 `.folio-table-box > .folio-rich-table-wrap > table.folio-rich-table`；三者共享 `lib/table-layout.ts` 构建期列宽求解器与窄容器四档查询（详见下文「统一表格列宽求解器」）。`remark-table` 将 ````` ```table ````` 围栏编译为纯 HAST 富内容网格表格（`.md` / `.mdx` 通用），单元格内支持完整块级 Markdown、公式与代码。
- **提示词围栏（`prompt`）**：`remark-prompt` 将 ```` ```prompt ```` 围栏编译为与 `<CopyPrompt>` 完全相同的卡片 DOM，正文纯文本保留并提供一键复制按钮（详见下文「提示词围栏」）。
- **思维导图围栏（`mindmap`）**：`remark-mindmap` 将 ```` ```mindmap ```` 围栏编译为纯 HAST 占位容器，导图数据在内存暂存并按需由 dev 中间件或构建产物 `/mindmap-data/*.json` 提供，零 `public/` 污染且兼容 `.md` / `.mdx`。
- **超大文档与数学插件**：`rehype-image-attrs` 注入 `decoding="async"` 与次图起 `loading="lazy"`；`rehype-figure-math` 渲染 `<figcaption>` 与 `<svg><text>` 内的 `$...$` 公式；`rehype-mathml-align` 紧跟 `rehype-katex` 运行（`perf.katexOutput` 非 `"html"` 时挂载），为 `<mtable>` 写入短 class 并由 `styles/mathml.css` 还原 MathML Core 忽略的 `columnalign`、`columnspacing` 与 `rowspacing`（覆盖普通公式、`rehype-figure-math` 产出的原始 HTML 节点与表格单元格公式）；`remark-mermaid` 转换 Mermaid 代码块并在隐藏标签页切换时响应 `folio:container-reveal` 自动重渲染。
- **卡片网格自动分组（`rehype-card-grid`）**：始终追加且无独立开关，将连续出现的 `layout="half"` 卡片（`GitHubCard`、`BilibiliCard`、`LinkCard` 或带 `.kit-card-layout.half` 的组件，含段落内相邻的 `mdxJsxTextElement` 节点）自动包入 `<div class="folio-card-grid not-content">`，行为保持不变；显式 `<CardGrid flow="row">` 的行优先等距排布由客户端 `initCardGrids` 另行处理，不改动该插件逻辑。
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
    prompt: true,
  },
});
```

- 每个插件均可在 `markdown` 选项中单独设为 `false` 关闭（`markdown.prompt` 同样默认 `true`）；插件通过 Astro 集成追加到站点现有 `markdown.remarkPlugins` / `rehypePlugins`，不覆盖用户自定义插件。`remarkCodeTabs` 与 `rehypeCardGrid` 无独立开关、始终挂载。
- `remark-includes` 仅允许读取站点根目录内的相对路径，禁止路径穿越项目根之外。
- 所有扩展插件均为本仓独立 MIT 实现，不携带未授权第三方源码。

### 统一表格列宽求解器

GFM Markdown 表格、原生 HTML/MDX `<table>`、`<RichTable>` 与 ````` ```table ````` 围栏共用 `lib/table-layout.ts` 中的纯函数求解器（`planTable`、`planHastRows`、`planTableHtml`、`planColStyles`、`planWrapStyle`，零运行时依赖）。

- **外层与内层结构**：所有表格统一包为外层 `.folio-table-box`（CSS 容器 `container: folio-table / inline-size`，`min-width: 0`）套内层 `.folio-table-wrap`（普通 GFM 表格）或 `.folio-rich-table-wrap`（`RichTable`、````` ```table ````` 围栏及带增强属性的原生表格），最内层才是 `<table>`。内层负责圆角边框与横向滚动，外层只负责测量可用列宽。
- **列宽变量与层级标记**：构建期按文本视觉宽度估算（ASCII 约 `0.6em`，全角字符约 `1.0em`）为每个 `<col>` 写入局部变量 `--n`（自然文本宽度 em）、`--f`（最小可读文本宽度 em）与 `--a`–`--d`（四个档位的斜率，无单位）；内层 wrap 上写入汇总变量 `--tn`（`--n` 之和）、`--tm`（`--f` 最小宽度之和）与 `--tc`（列数）。`<table>` 上的 `data-folio-t` 属性记录需要窄屏收缩的档位字母组合（`a`/`b`/`c`/`d`）；本身已能自然容纳的表格不写 `data-folio-t`，保持桌面布局。桌面端同时保留 `.folio-table--fit` / `.folio-table--fixed` / `.folio-table--dense` 等兼容类与标点 `<wbr>` 软断点。
- **四档窄容器查询**（`styles/tables.css` 中的 `@container folio-table` 规则，边界按正文字号 em 计）：
  - 档位 `a`：`max-width: 20.49em`（单元格横向内边距 `--folio-tpad: 0.8`）；
  - 档位 `b`：`min-width: 20.5em` 且 `max-width: 25.99em`（`--folio-tpad: 0.8`）；
  - 档位 `c`：`min-width: 26em` 且 `max-width: 32.99em`（`--folio-tpad: 0.92`）；
  - 档位 `d`：`min-width: 33em` 且 `max-width: 40.99em`（`--folio-tpad: 1`）。

  命中对应档位字母的表格切到 `table-layout: fixed; width: 100%`，`<col>` 宽度按 `clamp(最小可读宽度, 自然宽度 - 斜率 × (自然总宽 - 容器宽 + 3px), 自然宽度)` 计算，并受 `min-width: var(--folio-tmin)` 最小可读总和下限保护；同时收紧单元格 `padding-inline`、允许单元格正常换行并启用 `text-wrap: balance`。因为测量的是外层容器而非视口，分栏、侧栏或折叠容器内的表格同样准确响应。

### 三态表格模式、显式退出与打印

全局阅读偏好 `html[data-folio-table]` 取 `wrap`（缺省或空值，即自适应换行）、`full`（拉伸铺满）或 `scroll`（左右滑动），由 `folio-table-mode` 持久化。三态与窄容器档位的关系如下：

- **`wrap`（默认）**：窄容器四档规则生效（选择器均带 `:not([data-folio-table="scroll"])`），窄屏自动压缩列宽并换行；非 `scroll` 模式下 `.folio-table-wrap` 内的行内 `nowrap` 样式也会被覆盖为正常换行。
- **`full`**：窄容器档位同样生效；外层框、内层 wrap 与普通表格强制 `width: 100%`，若最小可读总宽仍超出容器，档位查询内表格字号通过 `clamp(10px, …, max(11px, 正文字号 - 2px))` 进一步缩小。宽容器下带 `data-folio-layout-locked="1"` 的富表格保持锁定布局。
- **`scroll`**：所有窄容器列宽覆盖规则通过 `:not([data-folio-table="scroll"])` 停用；表格恢复 `table-layout: auto; width: max-content; min-width: 100%; max-width: 50em`（`folio-table--fixed` 为 `min-width: max(100%, 50em)`），表头保持 `white-space: nowrap`，由 `.folio-table-wrap` / `.folio-rich-table-wrap` 承担横向滚动（锁定态富表格的最小宽度按自然总宽计算）。
- **显式 `layout` / `cols` / `nowrap` 退出**：对 `<RichTable>`、`` ```table `` 围栏和带 `data-*` 的原生表格，`layout="scroll"`、整表 `nowrap` 或作者给出的 `cols` 列数与求解网格列数不一致时，`resolveRichNarrowPlan` 不生成 `data-folio-t`，即完全退出窄容器档位计划。只要作者显式指定了 `layout`、`cols` 或 `nowrap` 任一项，内层 wrap 即带 `data-folio-layout-locked="1"`，全局 `full` / `scroll` 模式不会强行改写其宽度和布局锁（作者 `cols` 数量与列数相符且非 `scroll`/`nowrap` 时，仍可在窄容器获得自适应列宽）。
- **幂等不重复包裹**：`rehype-table-layout` 不进入 `.folio-table-box`、`.folio-table-wrap`、`.folio-rich-table-wrap` 子树（`.folio-prose-slot` 会显式重新开启正文排版上下文），跳过已带 `folio-rich-table` 类或已有 class 的原生表格，并跳过字符串中已含 `.folio-table-box` 等包装结构的原始 HTML 节点；位于 `.not-content` 隔离区内的表格不包裹，除非位于 `.folio-prose-slot` 内。
- **打印全宽不收缩**：`@media print` 强制 `.folio-table-box` 及其内层 wrap 为 `container-type: normal !important`、`width: 100% !important`、`max-width: 100% !important`、`overflow: visible !important`、`box-shadow: none !important`；表格 `width: 100% !important; min-width: 0 !important`，`<col>` 全部重置为 `width: auto !important` 丢弃窄屏列宽覆盖，保证纸面全宽与内容自然换行。

### 提示词围栏（prompt）

`markdown.prompt`（默认 `true`）启用 `lib/kit/remark-prompt.ts` 的 `remarkPrompt` 插件（从 `markdown/index.ts` 导出）：

- 语言标记为 `prompt` 的围栏（不区分大小写）被替换为与 `<CopyPrompt>` 一致的 `<figure class="folio-copy-prompt folio-code not-content">` 结构，包含头部图标、`label` 文本与 `[data-folio-copy-prompt]` 复制按钮。输出为纯 mdast `data.hName` 树，正文按空行拆分为多个 `<p class="folio-copy-prompt-p">` 置于 `<div class="folio-copy-prompt-text">` 内，每段内容作为纯文本节点输出（围栏内的 Markdown 记号不会被二次解析），在 `.md` 与 `.mdx` 中均无需 `rehype-raw`。
- 围栏 meta 支持 `label="..."` 或 `title="..."`（双引号、单引号或裸值）指定标题，缺省回退到插件默认 `label`（`"Prompt"`）。插件选项还支持自定义默认 `label` 与按钮无障碍标签 `copyLabel`（默认 `"Copy prompt"`）。
- 围栏始终输出复制按钮；客户端点击复制纯文本并原地切换对勾由 `lib/kit/code-copy.ts` 的全局委托统一处理（组件版 `<CopyPrompt>` 可用 `copyable={false}` 关闭按钮，围栏版不提供关闭参数）。

````markdown
```prompt label="Translation prompt"
Translate the following Markdown into concise technical Chinese, preserving all code spans.
```
````

```table cols="20%, 40%, 40%" border="all"
@row header
@th Option
@th Default
@th Effect
@row
@cell `markdown.prompt`
@cell `true`
@cell Compiles prompt fences into CopyPrompt cards
```

## 依赖

- `remark-directive`、`hast-util-from-html`、`hast-util-to-html`、`katex`、`rehype-katex`、`remark-math`、`mermaid`。
- `@expressive-code/plugin-line-numbers`、`@expressive-code/plugin-collapsible-sections`。

## 失败模式

- **`@include` 目标缺失或越界**：构建期报错提示具体源文件路径与目标路径，防止输出空白片段。
- **`==` 误命中公式或代码**：`remark-marker` 必须跳过围栏代码、行内代码与数学节点。
- **KaTeX 与表格管线顺序**：`rehype-figure-math` 与 `rehype-table-layout` 必须排在 `rehype-katex` 之前，否则 `<figcaption>` 内公式不会被渲染，或表格宽度估算被 KaTeX 展开后的 DOM 干扰；`rehype-mathml-align` 则必须排在 `rehype-katex` 之后，否则拿不到已展开的 `<mtable>` 节点。
- **错误选择 `scroll` 模式排查窄屏换行**：在 `html[data-folio-table="scroll"]` 下窄容器列宽规则本就停用，若期望窄容器内自动压缩列宽，应切回 `wrap` 或 `full` 并检查表格是否带显式 `nowrap` / `layout="scroll"` 退出标记。

## 验收

- 演示站 `/examples/markdown` 与 `/examples/math` 覆盖整文件 / 行号切片 / `#region` 引入、八色高亮、CelestPlume 提示框、智能表格三态切换、```` ```prompt ```` 围栏复制、自动缩写、图片点击放大与图注公式。
- 关闭任意单项（含 `markdown.prompt: false`）后对应语法保持原样，不影响其余插件运行。
- 同一表格在 GFM、`RichTable` 与 ````` ```table ````` 围栏三种写法下生成相同的外层 `.folio-table-box` 容器与窄容器列宽变量，打印预览中均为全宽且无阴影、无横向滚动框。
