# Starlight Folio

> 阅读友好、高性能、组件丰富的 Astro Starlight 文档框架：纸墨配色与隔离字体、可调排版与白纸打印照顾长文阅读；零 JS 公式与代码高亮、大文档滚动优化与分层缓存照顾速度；数十个零框架 MDX 组件与思维导图工作台照顾表达，另带统一水印、Pagefind 检索与 SEO/GEO/MCP。

[English](README.en.md) | 中文

**状态：主题包已完成提取（暂缓发布）。** `packages/starlight-theme-folio/` 已具备完整可发布结构；npm 发布、演示站部署与上游 PR 均处于暂缓状态（发布流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)）。能力契约见 [`docs/subsystems/index.md`](docs/subsystems/index.md)。

## 包含什么

- **四档纸墨配色 + 12 套零 JS 代码高亮**：灰、绿、米、深四套低疲劳纸墨方案与跟随系统，搭配全站平滑位姿过渡弹层与统一激活导轨的 `ThemeSelect`；内置与 `palette.css` 对齐的默认 `folio` 主题及 11 套 Shiki 精选代码高亮主题，基于纯 CSS 变量切换，零客户端 JS 重渲染，并支持 Expressive Code 分裂复制按钮：左半一键复制纯文本，右半下三角展开带格式 Word/RTF 菜单。
- **阅读设置与 12 中 8 西字体切换**：正文宽度、隐藏栏位、三态表格显示、字号、行距与块间距、代码高亮主题持久化；中文 12 档（黑体、宋体、楷体、仿宋、得意黑、霞鹜文楷、更纱黑体、思源黑体、思源宋体、霞鹜新致宋、霞鹜新晰黑、Maple CN）与西文 8 档（`mono`、`sans`、`serif`、`inter`、`geist`、`jetbrains`、`firamono`、`sourceserif`）严格按 `unicode-range` 码位隔离，默认黑体 + 等宽首屏零外部字体请求，中文 WebFont 按需切片加载，全站零原生 `<select>`。
- **多级分类、链接入口、归档、标签与 Pagefind 1.6 搜索**：最多三级分类树与未分类构建门禁，支持 `categories.groups` 分类首页多板块分组与 `links` 外部/快捷链接入口（挂载到分类路径而不生成占位文章），按需开启 `/archives` 与 `/tags`；独立 `/search` 页面支持按语言隔离索引与多选递归分类筛选树（含子树聚合计数与 Pagefind `any` OR 过滤）。
- **折叠答案、白纸打印与统一水印**：`<details data-answer>` 契约、顶栏三态开关、平滑开合动画（`initSmoothDetails`）、文末汇总分表，以及屏幕随主题、PDF 恒白底黑字、全宽无阴影表格、自动等待图片解码并支持三档图幅的 `/print/...` 独立打印壳；统一可配置水印覆盖打印预览、PDF、思维导图预览与全格式导出。
- **纯 SVG 思维导图引擎与全屏工作台**：支持 ```` ```mindmap ```` 围栏、`<MindMap />` 组件与 `/mindmap` 全屏工作台（基于 `FullscreenShell`），内置 14 种布局、节点编辑、搜索、拖拽、公式与代码节点、子导图、多格式导入导出（JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io 等），以及内嵌字体与统一水印的保真 SVG、PNG、透明 PNG、JPG、PDF、矢量 PDF 与离线交互 HTML 导出。
- **37 个零框架组件与统一表格求解**：提供 `AudioPlayer`（歌单、0.1–3.0x 倍速、LRC 双语歌词）、支持链接/提取码/网盘头部、右对齐下载胶囊与圆形外链按钮的 `FileTree` 与 `FileTreeFolder`/`FileTreeFile`、`FuseButton` 倒计时撤销与 `ButtonGroup`、`CopyPrompt` 与 ```` ```prompt ```` 围栏、`LayerCard`、`RichTable`、`Callout`、`Card`、`MindMap`、`Tabs` 等 37 个 MDX 组件；GFM、`RichTable` 与 ```` ```table ```` 共享统一列宽求解器与窄容器四档自适应；内置全局 Toast（显式 `color` 的 `addToast`）、`CardGrid` 行优先等距排布，并在 `/raw`、`llms.txt` 与 MCP 语料中自动降级为纯文本。
- **高性能与旧浏览器兼容**：默认零 JS 原生 MathML 公式渲染 + 内置 `Latin Modern Math` WOFF2、CDN 分层缓存策略（`_headers`）、`perf.*`（`prosePatch`、`contentVisibility`、零回流块级目录 `BlockToc`、`tocCompact` 与可选 `sidebarLazy` 侧栏折叠组懒加载）；顶栏 TOC 胶囊与右栏标题行带单 rAF 驱动的阅读进度环（手机纯环、平板与桌面环加百分比）；可选 `build.*`（并行 OG 分享图、`dataStore` 外置、SVGO 优化）；`compat.*` 默认输出 `color-mix()` 与 `dvh`/`svh`/`lvh` 视口单位回退，按需开启 `legacyBrowsers`（扁平 `@layer` 样式与 polyfill）、`mathmlFallback` 与 `browserNotice` 升级提示。
- **SEO、GEO、可选 SSR `/mcp` 与单次统计页脚**：默认开启结构化 OG、JSON-LD、`/robots.txt` 与 `/rss.xml`；按需输出 `/raw/*.md`、「问问 AI」分裂按钮、`llms.txt` 系列与 MCP 语料，并可在 `output: "server" | "hybrid"` 站点开启 `geo.mcp.serve` 注入基于 `/raw` 正文的 SSR `/mcp` Streamable HTTP 端点（需可选 peer `@modelcontextprotocol/server`）；2×2 页脚支持入页单次拉取的 Umami 统计、混合打分相关推荐与 404 URL 强预测。

## 仓库结构

```text
.
├── AGENTS.md                        # Collaboration, typography, and code rules (Chinese)
├── docs/                            # Documentation (Chinese source + English mirror)
│   ├── i18n/                        # Pairing contract, translation rules, terminology
│   ├── user/                        # Install, configuration, usage
│   ├── develop/                     # Repository map, build and verification
│   ├── reference/                   # Options and CSS tokens
│   └── subsystems/                  # Subsystem index and contracts
├── packages/starlight-theme-folio/  # Theme package source and public exports
├── scripts/                         # Documentation/content gates and MindMap CLI
├── src/                             # Demo app: content, components, config
│   ├── content/docs/                # Bilingual task-oriented docs (en root + zh/)
│   ├── components/                  # DemoHome and demo-only overrides
│   └── config/                      # Category tree mirroring the sidebar
├── THIRD-PARTY-LICENSES.md          # Third-party asset license inventory
└── .github/workflows/               # CI, release, and Starlight latest matrix
```

本分支即演示站：`astro.config.mjs`、`src/**`、`public/**` 直接消费 `packages/starlight-theme-folio/`；站点文档按任务组织于 `src/content/docs/`（en 根目录 + `zh/` 镜像）。

## 演示站文档地图

- 开始使用：`/getting-started/`（介绍、安装、快速上手、配置方案与拆分后的选项参考）
- 写作：`/writing/`（Markdown、代码块、公式、表格、提示与答案、思维导图）
- 阅读：`/reading/`（主题、字体、阅读设置与目录、打印与水印）
- 站点功能：`/features/`（导航分类、搜索、归档标签、多语言、统计、SEO/GEO）
- AI 与 MCP：`/ai/`（接入 Agent、自建 `/mcp`）
- 组件参考：`/components/`（37 个导出逐组件页，子组件在父页内成节）
- 参考与资源：`/reference/`（front matter、设计令牌）、`/changelog/`、`/about/`

## 本地验证

```bash
bun install
bun run check
bun run lint
bun run format:check
bun run check:docs
```

`check:docs` 串起六条门禁：双语配对（`check:i18n`）、中文排版（`check:cjk`）、答案泄漏（`check:answers`）、图标注册（`check:icons`）、零原生 `<select>`（`check:select`）与前置摘要覆盖率（`check:desc`）。

## 文档

- 第一次接触：[`docs/user/index.md`](docs/user/index.md)
- 要改代码：[`docs/develop/index.md`](docs/develop/index.md)
- 要查选项：[`docs/reference/options.md`](docs/reference/options.md)
- 要改某个面：[`docs/subsystems/index.md`](docs/subsystems/index.md)
- 文档协作：[`docs/i18n/README.md`](docs/i18n/README.md)
- 参与贡献：[`CONTRIBUTING.md`](CONTRIBUTING.md)

## 许可

MIT。第三方资产（Maple Mono 与 Latin Modern Math 字体、Lucide 与 LobeHub 图标、Shiki 与 fflate、从 Starlight 取用的组件）单独列在 `THIRD-PARTY-LICENSES.md`。
