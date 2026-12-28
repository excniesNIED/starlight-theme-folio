---
title: 变更记录
description: "starlight-theme-folio 0.1.0 首次发布包含的环境要求、新增能力、行为变更与缺陷修复。"
pubDatetime: 2026-12-01T00:00:00Z
tags: [变更记录, 版本]
---

`v0.1.0` 是 `starlight-theme-folio` 的首个发布版本（npm 包版本 `0.1.0`），汇总了从独立主题抽取到当前主题与演示站同步的全部成果。配置步骤见[安装指南](/zh/getting-started/installation/)，front matter 字段见[Front matter 参考](/zh/reference/frontmatter/)，CSS 变量见 [CSS 令牌参考](/zh/reference/tokens/)，完整发布文档见 GitHub 上的 [changelog/v0.1.0.md](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.md)。

## v0.1.0

### 环境要求

- Node.js 满足仓库 `engines` 约束（`>=22.23.4`）。
- `astro >=7.0.0 <8` 与 `@astrojs/starlight >=0.43.0 <1`，Starlight 使用 `scopedStyleStrategy: "where"` 配置。
- 主题直接分发 TypeScript 与 Astro 源码，挂载在 Starlight 的 `plugins` 数组中（`plugins: [folio()]`）。它是 Starlight 插件而非 Astro 顶层集成，不要用 `astro add` 安装。
- 用 `folioSchema` 扩展 Starlight 的 `docsSchema`，保留 front matter 中的 `tocCompact`、`printable`、`watermark`、`copyable`、`cover`、`foldQuestionHeadings` 与 `contentPassword`。
- 可选 peer 依赖只在特定功能下需要：`satori`、`@resvg/resvg-js`、`sharp` 用于 OG 分享图，`svgo` 用于构建后 SVG 优化，`@modelcontextprotocol/server` 用于带 SSR 适配器站点的 `/mcp`。

### 新增

#### 纸墨配色与零 JS 代码主题

- 四组低疲劳配色（`gray`、`green`、`cream`、`dark`）加 `system` 跟随系统，深色表面校准到 `#161512`、`theme-color` 为 `#1d1c18`，空的 `ThemeProvider` 覆盖避免 Starlight 双色脚本覆盖四色状态。
- 420ms 可打断对角主题扫屏带 `transitionSeq` 守卫与捕获阶段中断；非主题根视图过渡为 `0s`，具名共享元素 morph 保留开启。
- 12 套 Shiki 主题（默认 `folio` 加 11 套预设）通过 CSS 变量切换、客户端零重渲染，分裂复制按钮支持纯文本与带格式 Word/RTF 输出且按钮尺寸不变。
#### 阅读排版、字体与进度环

- `ReaderPrefs` 持久化栏位、正文宽度、字号、`2.05` 行高、`1.3em` 块间距、代码主题与三态表格（`wrap` / `full` / `scroll`），使用自定义列表框、零原生 `<select>`。
- 12 种中文字体与 8 种西文字体按 `unicode-range` 加载中文切片字体，并为 `ja`、`ko`、`zh-TW` 提供专属系统字体回退。
- 顶栏 TOC 胶囊与右侧标题行提供单 rAF 阅读进度环（手机仅圆环，平板与桌面圆环加百分比）、零回流 `BlockToc` 和默认 H2–H4 目录深度。
#### 37 个零框架 Kit 组件与表格求解器

- `starlight-theme-folio/kit` 导出 37 个组件，包括 `AudioPlayer`、结构化 `FileTree`（`FileTreeFolder` / `FileTreeFile`、按字段合并链接覆盖、提取码）、`FuseButton`（倒计时后触发 `folio:fuse-confirm`，再次点击或按 `Esc` 撤销）与 `ButtonGroup`、配 ```` ```prompt ```` 围栏的 `CopyPrompt`、`RichTable`、`MindMap` 和支持 URL `#hash` 直达的 `Tabs`。
- 任意容器嵌套配合 `.folio-prose-slot` 排版重入与展示时的 `folio:container-reveal` 事件，`smooth-details` 提供 280ms 平滑开合，`addToast` 支持显式颜色全局通知。
- GFM 表格、`<RichTable>` 与 ```` ```table ```` DSL 共用纯函数列宽求解器（`lib/table-layout.ts`），外层统一包裹一次 `.folio-table-box`。
- 构建期 MDX 转 Markdown 降级（`build/mdx-degrade.ts`）在 `/raw`、`llms*.txt` 与 MCP 语料间复用。
#### 思维导图引擎与统一水印

- 纯 SVG 思维导图引擎提供 14 种布局，支持 ```` ```mindmap ```` 围栏、`<MindMap />` 与按需开启的 `/mindmap` 工作台，支持 JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io 以及 SVG/PNG/JPG/PDF/离线 HTML 导入导出。
- 共享水印内核（`lib/watermark.ts`）覆盖打印预览、PDF、思维导图实时预览与全部导出格式，支持单页关闭；导入执行 MathML 与 URL 白名单及压缩包上限校验。
#### 分类、搜索、答案与打印

- 最多三级分类带未分类页面门禁、`categories.groups` 多板块分组、`links` 快捷入口与 `redirectTo`，`/archives` 与 `/tags` 按需开启并按语言严格隔离。
- 独立 `/search` 页基于 Pagefind 1.6，索引按语言隔离，支持带 OR 语义的递归分类筛选与请求 token 防旧结果覆盖；旧 `/docs/...` 重定向覆盖全部语言前缀。
- `<details data-answer>` 折叠配顶栏三态控制与文末汇总，按需开启的 `/print/[...slug]` 白底黑字打印壳支持全宽 `border-box` 表格、三档图幅与图片解码等待。
#### 十语言 UI 字典与演示镜像

- 内置 10 套 UI 文案表（`en`、`zh-CN`、`zh-TW`、`fr`、`es`、`pt`、`ru`、`de`、`ja`、`ko`），每套 223 个键且占位符一致；`zh-tw` 与 `zh-hant` 都解析到繁体中文。
- 演示站提供 10 种语言，每种都有完整的 64 页文档镜像以及本地化的导航、侧栏、分类树与页脚；繁体中文使用小写路由键 `zh-tw` 与 `lang="zh-TW"`。详见[多语言支持](/zh/features/i18n/)。
#### SEO、GEO、MCP 与统计

- 默认输出 OG 元数据、JSON-LD、`/robots.txt` 与 `/rss.xml`；按需开启 OG 分享图、构建后 SVGO、`/raw/[...id].md` 镜像、“问问 AI”分裂菜单、`llms.txt` 导出、静态 MCP 语料与带受限正文拦截的 SSR `/mcp`。详见 [SEO 与 GEO](/zh/features/seo-geo/) 和[连接 Agent](/zh/ai/connect/)。
- Umami 脚本在空闲时单次注入，页脚浏览量与在线人数进页单次拉取且不轮询，工作台状态切换上报去重后的虚拟页面浏览。

### 变更

- **视觉与 CSS 契约**：组件根节点统一带 `not-content`；卡片、提示块与手风琴共用 `--folio-pill-border` 细边框与 `--folio-card-shadow`（打印时去除）；文字链接悬停显示强调色虚线下划线，卡片保持 `text-decoration: none !important`。
- **写作规则**：`.mdx` 中的加粗统一用 `<strong>`；提示块使用原生 `:::note[标题]` 或 Kit `<Callout>`；所有下拉框统一使用 `SelectDropdown.astro`，不再使用原生 `<select>`。
- **公式与兼容默认值**：默认输出原生零 JS MathML（`perf.katexOutput: "mathml"`）并随附 `Latin Modern Math` WOFF2，修复 `<mtable>` 对齐；`compat.colorMixFallback` 默认开启；`compat.legacyBrowsers` 与 `compat.browserNotice` 按需开启；`mathmlFallback` 只在缺少 `MathMLElement` 时加载 KaTeX 样式。
- **性能与导航**：`perf.*` 提供 `prosePatch`、`contentVisibility` 与 `sidebarLazy`（外置 `/sidebar-data.json` 并在 `robots.txt` 屏蔽）开关；全局 4px 细滚动条；视图过渡使用 `toTransitionName(pathname)` 并带重名保护。
- **演示站结构**：演示信息架构改为任务导向并替换原示例画廊，首页拆分为六张单一主题卡片，其中包含独立的 LLM 与 Agent 卡片并链接到 `/ai/connect/`。

### 修复

- 内联分裂复制按钮 caret SVG 修复图标样式被覆盖的问题；重写 `FileTree` 行结构与链接合并；恢复各断点下准确的 TOC 进度环数值。
- 阻止主题脚本用双色值覆盖四色纸墨配色；侧栏列回收样式改为由 `html[data-folio-prefs-ready]` 门控，避免服务端渲染的侧栏在脚本执行前被隐藏。
- 通过把顶栏复制运行时挂载条件加入 `[data-folio-copy-prompt]` 修复 `CopyPrompt` 默认不可见问题，并让其段落尺寸跟随阅读设置；修复窄栏与标签页下 `FileTree` 和 `CopyPrompt` 的布局抖动。
- 构建期内联图标改用 `*.svg?raw`，避免小图标被转成 data URI 导致 `<use>` 引用失效。
- 修复跨语言镜像问题：繁体大写 locale 键造成重复嵌套路由、YAML 摘要含未加引号的冒号、`PropsTable` 缺少表头标签、西语与俄语示例里的 `<label>` 被当作 JSX 解析、韩语与俄语配置指南各有 50 处失效页内锚点、葡语打印路由前缀错误、西语 CSS 小数逗号，以及残留的“30 个组件”“90 个图标”旧计数。

### 快速开始

安装主题包，并按需安装可选构建 peer 依赖：

- 安装包：在已有 Starlight 站点运行 `npm install starlight-theme-folio`（或 `bun add starlight-theme-folio`）。
- OG 与 SVG 优化用的可选 peer：`npm install -D satori @resvg/resvg-js sharp svgo`。
- 在 Starlight 的 `plugins` 数组中挂载 `folio()`，并在 `astro.config.mjs` 设置 `scopedStyleStrategy: "where"`；完整配置片段见[快速开始](/zh/getting-started/quickstart/)与[包 README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md)。
- `/print`、`/mindmap`、`/archives`、`/tags` 等可选路由默认关闭，需在 `folio({ ... })` 中显式开启。

### 合并记录

首个版本合并了以下上游 PR：

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1)：贡献指南与 GitHub 模板。
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2)：抽取独立主题包，加入自定义下拉与 SEO/GEO 基础。
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3)：双语演示站与 GEO 端点。
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4)：主题视觉、Kit 组件、Markdown 扩展与阅读升级。
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5)：演示站同步与首页、分类样式调整。
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6)：分裂复制 caret 修复、`FileTree` 重写与 TOC 进度环。
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7)：任务导向的双语演示信息架构。
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8)：新增 8 套 UI 字典与按文字区分的 CJK 字体回退。
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9)：十语言演示站接线、八种新语言各 64 页文档镜像与配对门禁泛化。
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10)：首页特性卡重拆并加入独立 LLM 与 Agent 卡。

### 验证结果

发布分支上已运行的检查：

- `npm run format:check`、`npm run lint` 与 `npm run check:docs`（配对、中文排版、答案防泄漏、图标完整性、零原生下拉框、description 检查）全部通过。
- `npm run check`（`astro check`）0 错误、0 警告通过。
- `npm run build` 无报错构建 2,260 个页面，生成覆盖 630 篇文档的 `llms.txt`；首页、指南、组件与打印路由的十语言冒烟检查全部通过。
- 在 `packages/starlight-theme-folio` 内执行 `npm pack --dry-run` 确认包含 `LICENSE`、`THIRD-PARTY-LICENSES.md` 与包 README 且不含 `node_modules`。发布通过 `.github/workflows/release.yml` 手动触发。
