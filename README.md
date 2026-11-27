# Starlight Folio

> 纸与墨的长文阅读体验与高性能 Starlight 文档框架：四档纸墨配色、6 中 3 西码位隔离字体、Pagefind 1.6 分类检索、白纸打印、SEO/GEO 与 22 个零框架 MDX 组件。

[English](README.en.md) | 中文

**状态：主题包已完成提取（暂缓发布）。** `packages/starlight-theme-folio/` 已具备完整可发布结构；npm 发布、演示站部署与上游 PR 均处于暂缓状态（发布流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)）。能力契约见 [`docs/subsystems/index.md`](docs/subsystems/index.md)。

## 包含什么

- **四档纸墨配色 + 跟随系统**：灰、绿、米、深四套低疲劳纸墨方案，搭配统一激活指示器的自定义下拉 `ThemeSelect` 与视图过渡动效。
- **阅读设置与独立字体切换**：正文宽度、隐藏栏位、三态表格显示、字号、段落间距持久化；中文六档（黑体、宋体、霞鹜文楷、霞鹜新致宋、霞鹜新晰黑、Maple CN）与西文三档（等宽、无衬线、衬线）严格按 `unicode-range` 码位隔离，默认黑体 + 等宽首屏零外部请求，中文 WebFont 按需切片加载。
- **多级分类与 Pagefind 1.6 独立搜索**：最多三级分类树与未分类构建门禁，独立 `/search` 页面支持按语言隔离索引与层级多选过滤。
- **折叠答案与白纸打印**：`<details data-answer>` 契约、顶栏三态开关、文末汇总与自动识别分表，以及屏幕随主题、PDF 恒白底黑字、自动等待图片加载并支持三档图幅的 `/print/...` 独立打印壳。
- **组件库与 Markdown 扩展**：Tabs、Steps、FileTree、SelectDropdown、卡片网格、时间线、MCP 交互卡片、静态加密门等 22 个零框架 MDX 组件，配套 include、八色高亮、CelestPlume 提示框、智能表格排版、触屏可访问缩写、图片灯箱、图注公式与 Mermaid 扩展。
- **超大文档工程优化**：内置 `perf.*`（`prosePatch`、`contentVisibility`、默认零 CSS 开销 MathML 公式 + 内置 Latin Modern Math 字体、零回流 TOC）与可选 `build.*`（OG 分享图、`dataStore` 外置、SVGO 优化）。
- **SEO、GEO 与 MCP 语料**：默认开启结构化 OG、JSON-LD、`/robots.txt` 与 `/rss.xml`；按需输出 `/raw/*.md`、「问问 AI」分裂按钮、`llms.txt` 系列与 12 平台自建指南配套的 MCP 语料。
- **完整双语与可配置页脚**：内置 `en` / `zh-CN` 词条、纯图标自定义 `LanguageSelect`、统一 404 语言同步与智能 URL 预测，以及支持延迟 Umami 访问量统计与双列高度配对相关推荐的 2×2 页脚。

## 仓库结构

```text
.
├── AGENTS.md                        # 协作与代码强制约定（中文）
├── docs/                            # 文档（中文主文件 + 英文镜像）
│   ├── i18n/                        # 配对契约、翻译规则、术语
│   ├── user/                        # 安装、配置、主题用法
│   ├── develop/                     # 仓库地图、构建与验证
│   ├── reference/                   # 选项与 CSS token
│   └── subsystems/                  # 子系统索引与契约
├── packages/starlight-theme-folio/  # 主题包源码与公开导出
├── scripts/                         # 文档与内容门禁脚本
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

`check:docs` 串起三条门禁：双语配对、中文排版、答案泄漏。

## 文档

- 第一次接触： [`docs/user/index.md`](docs/user/index.md)
- 要改代码： [`docs/develop/index.md`](docs/develop/index.md)
- 要查选项： [`docs/reference/options.md`](docs/reference/options.md)
- 要改某个面： [`docs/subsystems/index.md`](docs/subsystems/index.md)
- 文档协作： [`docs/i18n/README.md`](docs/i18n/README.md)
- 参与贡献： [`CONTRIBUTING.md`](CONTRIBUTING.md)

## 许可

MIT。第三方资产（Maple Mono 与 Latin Modern Math 字体、图标、从 Starlight 取用的组件）单独列在 `THIRD-PARTY-LICENSES.md`。
