# Starlight Folio

> 纸墨配色、长文阅读体验与高性能 Starlight 文档框架：四档纸墨配色、12 套零 JS 代码高亮主题、6 中 3 西码位隔离字体、零 JS 原生 MathML 公式、SVG 思维导图引擎、统一可配置水印、Pagefind 1.6 分类检索、白纸打印、SEO/GEO 与 30 个零框架 MDX 组件。

[English](README.en.md) | 中文

**状态：主题包已完成提取（暂缓发布）。** `packages/starlight-theme-folio/` 已具备完整可发布结构；npm 发布、演示站部署与上游 PR 均处于暂缓状态（发布流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)）。能力契约见 [`docs/subsystems/index.md`](docs/subsystems/index.md)。

## 包含什么

- **四档纸墨配色 + 12 套零 JS 代码高亮**：灰、绿、米、深四套低疲劳纸墨方案与跟随系统，搭配全站平滑位姿过渡弹层与统一激活导轨的 `ThemeSelect`；内置与 `palette.css` 对齐的默认 `folio` 主题及 11 套 Shiki 精选代码高亮主题，基于纯 CSS 变量切换，零客户端 JS 重渲染，并支持 Expressive Code 分裂复制按钮（带格式 Word/RTF 与纯文本切换）。
- **阅读设置与独立字体切换**：正文宽度、隐藏栏位、三态表格显示、字号、行距与块间距、代码高亮主题持久化；中文六档（黑体、宋体、霞鹜文楷、霞鹜新致宋、霞鹜新晰黑、Maple CN）与西文三档（等宽、无衬线、衬线）严格按 `unicode-range` 码位隔离，默认黑体 + 等宽首屏零外部请求，中文 WebFont 按需切片加载，全站零原生 `<select>`。
- **多级分类、归档、标签与 Pagefind 1.6 搜索**：最多三级分类树与未分类构建门禁，按需开启 `/archives` 时间归档与 `/tags` 标签索引页；独立 `/search` 页面支持按语言隔离索引与层级多选过滤。
- **折叠答案、白纸打印与统一水印**：`<details data-answer>` 契约、顶栏三态开关、文末汇总分表，以及屏幕随主题、PDF 恒白底黑字、全宽表格、自动等待图片解码并支持三档图幅的 `/print/...` 独立打印壳；支持可配置标题、描述、颜色、字体、透明度、旋转角度与平铺策略的统一水印，覆盖打印预览、PDF、思维导图预览与全格式导出。
- **纯 SVG 思维导图引擎与全屏工作台**：支持 ```` ```mindmap ```` 围栏、`<MindMap />` 组件与 `/mindmap` 全屏工作台（基于 `FullscreenShell`），内置 14 种布局、节点编辑、搜索、拖拽、公式与代码节点、子导图、多格式导入导出（JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io 等），以及内嵌字体与统一水印的保真 SVG、PNG、透明 PNG、JPG、PDF、矢量 PDF 与离线交互 HTML 导出。
- **30 个零框架组件与 Markdown 扩展**：提供 `RichTable`、`Row`、`Cell`、`Columns`、`Column`、`Callout`、`Card`、`MindMap`、`Tabs`（支持 URL `#hash` 直达与嵌套显隐通知）、`Steps`、`FileTree`、`SelectDropdown`、`CardGrid`、`Timeline`、`McpExample`、`EncryptedContent` 等 30 个 MDX 组件与任意容器嵌套能力，配套 `includes`、八色高亮、```` ```table ```` DSL、智能表格排版、触屏可访问缩写、图片灯箱、图注公式与 Mermaid 扩展。
- **高性能与超大文档工程优化**：默认零 JS 原生 MathML 公式渲染 + 内置 `Latin Modern Math` WOFF2、CDN 分层缓存策略（`_headers`）、`perf.*`（`prosePatch`、`contentVisibility`、零回流块级目录 `BlockToc` 与 `tocCompact`）与可选 `build.*`（并行 OG 分享图、`dataStore` 外置、SVGO 优化）。
- **SEO、GEO、MCP 与单次统计页脚**：默认开启结构化 OG、JSON-LD、`/robots.txt` 与 `/rss.xml`；按需输出 `/raw/*.md`、「问问 AI」分裂按钮、`llms.txt` 系列与 12 平台自建指南配套的 MCP 语料；2×2 页脚支持入页单次拉取、无动态轮询的 Umami 统计（总浏览量与最近一小时访问人数）以及混合打分高度配对相关推荐与 404 URL 强预测。

## 仓库结构

```text
.
├── AGENTS.md                        # 协作、排版与代码强制约定（中文）
├── docs/                            # 文档（中文主文件 + 英文镜像）
│   ├── i18n/                        # 配对契约、翻译规则、术语
│   ├── user/                        # 安装、配置、主题用法
│   ├── develop/                     # 仓库地图、构建与验证
│   ├── reference/                   # 选项与 CSS token
│   └── subsystems/                  # 子系统索引与契约
├── packages/starlight-theme-folio/  # 主题包源码与公开导出
├── scripts/                         # 文档与内容门禁脚本、思维导图转换 CLI
├── THIRD-PARTY-LICENSES.md          # 第三方资产许可清单
└── .github/workflows/               # CI、发布与 Starlight 最新版矩阵
```

演示站应用（`astro.config.mjs`、`src/**`、`public/**`）位于 `demo` 分支，直接消费 `packages/starlight-theme-folio/`。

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
