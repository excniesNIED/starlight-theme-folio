---
title: 变更记录
description: starlight-theme-folio 未发布阶段的全部功能演进、破坏性变更、迁移说明与相关文档索引。
pubDatetime: 2026-12-01T00:00:00Z
tags: [变更记录, 版本]
---

`starlight-theme-folio` 目前处于发布前阶段（`0.1.0` 尚未发布至 npm），所有已落地的基线提取与持续演进统一汇总在 `[未发布]` 下。

## [未发布]

### 新增

- **独立主题包与纸墨配色体系**：
  - 提取 `starlight-theme-folio` 独立包，提供 `.`、`./schema`、`./kit`、`./answers`、`./print`、`./categories`、`./locale`、`./i18n` 与 `./build` 子入口。
  - 内置灰、绿、米、深四套低疲劳纸墨方案（深炭暗色画布 `#161512`、`theme-color: #1d1c18`）与 `system` 系统联动、对角线 View Transition 擦除动效，以及阻止 Starlight 双态脚本覆盖主题的空 `ThemeProvider` 覆写。
  - 提供 `ReaderPrefs` 阅读设置面板（栏位布局、正文宽度回收、页头区域开关、三态表格显示、独立中/西文字体、代码高亮主题、字号、正文 `2.05` 行距与默认 `1.3em` 块间距）及全套外壳覆写（`Head`、`Header`、可折叠 `Sidebar`、`PageFrame`、`MobileMenuToggle`、滚动零回流 `BlockToc` 与 `tocCompact`、`PageTitle` 视差封面、`MarkdownContent`、`ReaderTip`、`Pagination`、`RelatedPosts` 与 2×2 `Footer`）。
- **12 套零 JS Shiki 代码高亮主题与分裂复制按钮**：
  - 新增语义化 Shiki 主题引擎（`styles/code-themes.css`），默认使用与 `palette.css` 对齐的 `folio` 主题，另内置 11 套精选 Shiki 代码高亮主题，在 `ThemeSelect` 与 `ReaderPrefs` 中纯 CSS 变量即时切换，零客户端 JS 重渲染。
  - 升级 Expressive Code 复制控件为分裂按钮，支持在带格式（Word/RTF 富文本）与纯文本之间自由切换。
- **纯 SVG 思维导图引擎、`/mindmap` 全屏工作台与 `FullscreenShell`**：
  - 新增独立全屏壳组件 `components/FullscreenShell.astro` 及按需开启的 `mindmap: true`（`/mindmap`）思维导图工作台路由。
  - 构建纯 SVG 思维导图引擎（`lib/mindmap/`、`<MindMap />` 与纯 HAST ```` ```mindmap ```` 围栏，经内存 Vite 中间件与 `outDir/mindmap-data/*.json` 输出，零 `public/` 污染），内置 14 种布局、节点内联编辑、中文输入法防误触、拖拽、搜索、公式/代码/图片/嵌套子导图节点、8+ 格式导入导出（JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io），以及内嵌字体与统一水印的保真 SVG、PNG、透明 PNG、JPG、PDF、矢量 PDF 与离线交互 HTML 导出。
- **统一可配置水印系统（`watermark`）**：
  - 抽取统一水印渲染内核（`lib/watermark.ts`），支持配置 `title`、`description`、`color` / `darkColor`、`opacity` / `darkOpacity`、`angle`、`titleFont` / `descriptionFont`、`layout`（`auto` / `center` / `tile`）及分目标开关，统一驱动 `/print/` 预览与 PDF、思维导图实时视口、导出 SVG/PNG/JPG/PDF 与离线 HTML（含 HTML 内导出 SVG），单页可通过 `watermark: false` 跳过。
- **30 个零框架 Kit 组件与任意容器嵌套**：
  - 从 `starlight-theme-folio/kit` 全量导出 30 个 MDX 组件：`RichTable`、`Row`、`Cell`、`Columns`、`Column`、`Callout`、`Card`、`MindMap`、`SelectDropdown`（固定视口防裁切自动翻转与纯图标模式）、`Tabs`、`TabItem`（支持 URL `#hash` 直达与 `folio:container-reveal` 隐藏容器显隐通知）、`Steps`、`FileTree`、`CardGrid`、`CodeBlock`（单块、多标签、`compact`）、`Timeline`、`Accordion`、`AccordionItem`（支持嵌套作用域互斥 `exclusive`）、`Preview`、`PropsTable`、`Badge`（含 `variant="ink"` 高对比墨色胶囊）、`Kbd`、`Icon`、`LinkCard`、`GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo`、`EncryptedContent` 与 `McpExample`。
  - 统一 `.folio-prose-slot` 正文重入、`--folio-cell-bg` 与 `--folio-surface-bg` 嵌套表面色隔离，以及全站弹层平滑位姿过渡（`lib/popover-manager.ts`，全站零原生 `<select>`）。
- **Markdown 扩展与智能表格**：
  - 新增纯 HAST ```` ```table ```` 块级表格 DSL（`remark-table`）、智能表格排版（`rehype-table-layout` 的 `.folio-table-wrap`、紧凑/定宽/密集分档、`<wbr>` 软断点与 `rowspan` 对齐）、`remark-includes`、八色荧光高亮（`remark-marker` 与语义别名）、触屏/键盘可达 `remark-abbreviations`、`remark-code-tabs`、`rehype-image-zoom`、`rehype-figure-math`、`remark-mermaid`、`rehype-card-grid` 与 `rehype-image-attrs`。
  - 将 `perf.katexOutput` 默认值切至零 JS 原生 `"mathml"`，内置 `Latin Modern Math` WOFF2（`styles/mathml.css`），并在 Pagefind 默认排除 `.katex-mathml` 与 `math annotation`。
- **导航、内容发现与白纸打印**：
  - 新增按需开启的 `/archives` 时间归档、`/tags` 与 `/tags/[tag]` 标签页、`PostRows` 吸顶日期与竖线分栏列表、多级 `/categories` 与构建期 `onUncategorized` 校验、按语言隔离的 Pagefind 1.6 `/search`、双语 `/about` 关于页，以及 404 URL 强预测（`lib/url-prediction.ts`、「最可能」`ink` 徽标与 `pathAliases`）。
  - 构建 `<details data-answer>` 折叠答案、顶栏三态开关、文末参考答案汇总，以及具备打印前自动图片解码等待（`waitForPrintImages`）、全宽打印表格、三档打印图幅（`compact` / `auto` / `full`）与路由冲突检测的独立白纸打印壳 `/print/[...slug]`。
- **SEO、GEO、MCP、入页单次 Umami 统计与六条质量门禁**：
  - 默认启用 Head SEO、JSON-LD、`/robots.txt` 与 `/rss.xml`；按需开启 `/raw/[...id].md`（内置零依赖 `build/mdx-degrade.ts` 将 `.mdx` 组件降级为标准 Markdown 并复用于 `llms*.txt` 与 MCP）、标题区「问问 AI」分裂菜单、`llms.txt` 系列、配套 12 平台自建指南的 MCP 语料（`catalog.js` / `bodies.js`）与受保护正文 AI/MCP 提示词守卫（`lib/ai-prompts.ts`）。
  - 新增 `footer.analytics`，支持入页单次拉取 Umami 统计（`cacheTtlMs: 0`，无后台定时轮询，展示「浏览量」与「在线」近一小时访客）、`Footer.astro` 与 `FullscreenShell.astro` 共用 `scheduleFolioAnalytics` 空闲注入、`trackFolioPageview` 虚拟页面浏览上报（已接入思维导图工作台）以及 `localStorage["umami.disabled"] === "1"` 静默退出。
  - 新增分层 CDN 缓存头 `public/_headers`，并在 `AGENTS.md` 固化文档与排版规范，配套六条 `check:docs` 门禁（`check:i18n`、`check:cjk`、`check:answers`、覆盖 90 枚 SVG 的 `check:icons`、`check:select` 与 `check:desc`）。

### 变更

- **默认字体与码位隔离**：默认中文设为 `hei`（黑体）、默认西文设为 `mono`（等宽），通过显式默认字段解析；全部西文字体严格限定 `LATIN_UNICODE_RANGE` 码位隔离，四款中文 WebFont（`wen-kai`、`zhi-song`、`xi-hei`、`maple-cn`）采用按需 `cn-font-split` 切片样式表，首屏零外部字体请求。
- **自定义下拉菜单与统一激活导轨**：以纯图标自定义下拉菜单覆写 `LanguageSelect`，并与 `ThemeSelect`、`SelectDropdown` 及阅读设置菜单共用 `.folio-menu-option` 左侧主题色导轨。
- **移动抽屉、卡片、分页与相关推荐**：通过 `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` 重写 `<50rem` 窄屏抽屉（`data-folio-mobile-nav="open"` + `.main-frame` `inert`），将 `CardGrid` 与 `/categories` 升级为列式自适应多列布局（`column-count: 2/3`），将 `Pagination` 与 `RelatedPosts` 升级为单外框双列网格（混合 IDF 打分 + 构建期高度配对），页脚默认归属改为 `Starlight Folio` 并新增 X 社交入口。
- **文档体系与产品定位**：围绕“纸墨配色、长文阅读体验与高性能文档框架”统一更新自述文件、包描述、关于页与首页内容；在完成契约迁移后移除早期路线图草稿。

### 修复

- **块级目录与视图过渡**：集中修复 5 项 `BlockToc` 缺陷（默认覆盖 H2–H4 标题层级、跳级引导线、滚动区间高亮、折叠状态持久化与 ClientRouter 过渡清理），在 `CategoryCard` 与 `PostRows` 引入页内重复 `view-transition-name` 守卫，在 `astro:before-swap` 同步拷贝字体属性，并修复静态 404 连字符接数字 `dataset` 键名失效问题。
- **打印、表格与嵌套容器**：强制打印预览表格全宽显示，修复 `rehype-table-layout` 在 `rowspan` 合并行时的列宽坍塌，校准打印时间线左侧标尺位置（`left: 0.25rem`），补齐 `.folio-prefs-section[hidden]` 与 `.print-control[hidden]` 显隐规则，移除 `.print-answers-appendix` 废弃的 `.is-active` 类，通过 `folio:container-reveal` 修复隐藏标签页内的 Mermaid 渲染，并修复嵌套 `<Accordion exclusive>` 的互斥作用域串扰。
- **工具栏图标与资源打包**：清理 `.folio-code-toolbtn svg` 竞争性显示规则，以 `WeakMap` 定时器修复 `Mermaid` 复制按钮双击卡死，为 `EncryptedContent` 补齐 `Icon.eyeOff` 与 `aria-pressed`，限制 Vite `assetsInlineLimit` 防止 SVG 雪碧图标被内联为 `data:` URI，并显式声明运行时依赖（`shiki`、`fflate`、`hast-*`、`unist-*`）。

### 破坏性变更

- **全新 `--folio-*` 命名空间与平台基线**：要求 Astro 7（`>=7.0.0 <8`）、`@astrojs/starlight >=0.43.0 <1` 并开启 `scopedStyleStrategy: "where"`，全仓样式、DOM 属性与存储键统一使用 `--folio-*` / `folio-*` / `data-folio-*`。
- **`perf.prosePatch` 与字体强校验**：统一使用 `perf.prosePatch`（`"off" | "warn" | "apply"`，默认 `"warn"`）；在 `fonts` 声明非内置 WebFont `family` 时必须提供 `woff2` 或 `stylesheet`，否则启动期立即报错。
- **`printable` 可选语义与原生 `footer.analytics`**：`folioSchema` 将 `printable` 设为 `z.boolean().optional()`，确保仅显式 `printable: false` 或 `copyable: false` 触发受保护内容 AI/MCP 守卫；`footer.analytics` 取代消费侧包装 `Footer` 的旧方案。

### 迁移说明

1. 确认 `astro.config.mjs` 已开启 `scopedStyleStrategy: "where"`，并在启用 Folio Markdown 插件时配置 `markdown: { processor: unified({}) }`。
2. 确认 `src/content.config.ts` 使用 `docsSchema({ extend: folioSchema })` 扩展内容集合校验。
3. 将原自定义 `Footer` 包装中的 Umami 配置（`websiteId`、`shareUrl`、`scripts`）迁入 `folio({ footer: { analytics } })`。
4. 若在 `fonts` 中注册自定义中/西文 WebFont，请提供 `woff2` 或 `stylesheet`；若偏好原“宋体 + 衬线”默认，请显式配置 `fonts.default`。
5. 将历史 `/docs/roadmap/` 链接更新为 `/changelog/` 或 `/docs/subsystems/`。

### 相关文档

- [安装与集合接线](/zh/docs/user/installation/)
- [选项参考](/zh/getting-started/configuration/)
- [设计令牌](/zh/docs/reference/tokens/)
- [子系统契约索引](/zh/docs/subsystems/)
- [仓库地图](/zh/docs/develop/repo-map/)
- [验证与性能基线](/zh/docs/develop/testing/)
- [MCP 自建部署指南（12 种平台）](/zh/docs/user/mcp-deployment/)
