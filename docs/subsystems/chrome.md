# Chrome（外壳与导航）

> 状态：已定。覆盖顶栏、侧栏、页内目录、标题区、阅读提示、前后页、相关推荐与页脚。

[English](chrome.en.md) | 中文

## 职责

- **Head**：将 `<meta name="theme-color">` 置于预绘制内联脚本之前，由预绘制脚本同步写入主题、`data-mode`、表格显示模式、字体与阅读布局属性；加载 `<ClientRouter />`；按页内容按需注入 `styles/mathml.css`（默认）或 `katex.min.css`；输出去重标题、结构化 OG/社媒标签、JSON-LD、RSS/Markdown 可发现性标签与 `ai-content-policy`；可选启用 `langPref` 语言偏好重定向。
- **Header、PageFrame、MobileMenuToggle 与 LanguageSelect**：渲染站点标题、可配置顶栏导航 `nav`、窄屏标题与 TOC 胶囊无缝切换、可选折叠答案三态按钮、仅在存在侧栏时显示的抽屉切换钮、搜索入口、社交图标、阅读设置、`ThemeSelect`，以及覆写后的**仅图标自定义下拉 `LanguageSelect`**（消除 Windows 原生蓝白 `<select>`）。`PageFrame` 与 `MobileMenuToggle`（配合 `lib/mobile-nav.ts`）在 `<50rem` 窄屏显式通过 `html[data-folio-mobile-nav="open"]` 驱动移动导航抽屉与 `.main-frame` 焦点陷阱（`inert`），彻底避免 iOS Safari 原生 Popover 冲突。
- **Sidebar 与 SidebarSublist**：左侧目录树支持桌面端折叠持久化（`folio-sidebar-collapsed`）与无左栏布局下的桌面原生 `popover` 抽屉（由 `syncDesktopDrawerPopover` 统一管理）；目录组图标改用 `?url` 外置 SVG，消除内联重复。
- **BlockToc 与 MobileTableOfContents**：右栏块级目录支持连续可见区间高亮、目录折叠持久化（`folio-toc-folded`）、返回顶部与 `tocCompact` 压缩；移动端第二行目录条置空，由顶栏胶囊接管。
- **PageTitle**：支持 Notion 风格 `cover` 视差封面图（滚动驱动动效全部使用 longhand）、带 `transition:animate="initial"` 的 `<h1>`、副标题、BrushUp 风格分裂操作按钮（打印 / 复制与下载 Markdown / 「问问 AI」Web 与 Agent 双 Tab 菜单 / MCP 入口，按 `printable`、`geo.rawMarkdown` 与 `geo.mcp` 门控）以及 `copyable: false` 禁复制守卫。
- **MarkdownContent 与 ReaderTip**：包装 Starlight 正文，按需提供可关闭阅读提示、题目标题折叠作用域与加密门。
- **Pagination、RelatedPosts 与 Footer**：单外框圆角 2 列 `Pagination` 与 `RelatedPosts`（文档页采用 URL + IDF 标签 + 分类层级 + 近期度混合打分与构建期确定性高度配对零 JS 渲染；404 页按需加载 `lib/url-prediction.ts` 实现 URL 强预测、「最可能」`ink` 徽标与 1/2/3 列子分类推荐网格），以及支持 `copyright` / 动态年份同步 / `poweredBy` 与延迟 Umami 统计的 2×2 页脚。

## 对外契约

- 所有组件 UI 文案统一走 `Astro.locals.t()`，严禁在组件内写死单语字面量。
- 顶栏导航由 `nav` 选项注入，默认为空数组；多语言站自动在顶栏右侧显示 Folio 覆写的纯图标自定义下拉 `LanguageSelect`。
- 图标统一通过 `assets/icons/*.svg?url` + `<use href>` 引用，组件内不写 `<path>`。
- TOC 共用 `lib/toc.ts` 的 `buildTocEntries`：排除 `_top` 合成根，跳档时保留 5px 列留白，不画悬空引导线；滚动路径零 DOM 几何读取。
- `Footer.astro` 与 `FullscreenShell.astro` 共享 `lib/umami-stats.ts` 的 `scheduleFolioAnalytics` 与 `trackFolioPageview` 能力；页脚采用可配置 2×2 结构与入页单次 Umami 统计查询（`footer.analytics`，无后台轮询，展示「浏览量」与「在线」），不在组件源码中硬编码任何站点 ID 或私有品牌。

## 依赖

- `virtual:starlight/components/*`、`@astrojs/starlight/components/*`（`SidebarPersister`、`SidebarRestorePoint`、`MarkdownContent`）。
- `virtual:starlight-theme-folio/config`、`lib/toc.ts`、`lib/reader-prefs.ts`、`lib/sliding-indicator.ts`。

## 失败模式

- **丢弃 `LanguageSelect`**：自定义 Header 若漏掉 `LanguageSelect`，多语言站会失去语言切换入口。
- **动画简写**：在滚动驱动视差封面中使用 `animation` 简写会被 CSS 压缩器破坏，必须使用 longhand 属性。
- **未加 `transition:animate="initial"`**：会导致 Astro 为每个过渡名生成数 KB 内联关键帧 CSS。

## 验收

- 桌面、平板、手机三断点下，顶栏控件高度一致，窄屏 TOC 胶囊与侧栏抽屉可正常开关。
- 多语言配置下顶栏右侧出现语言选择器，切换至 `/zh/` 后全部 Chrome 按钮文案同步为中文。
- 1000+ 标题长文滚动时 TOC 追踪无卡顿，跳过 `_top`，`tocCompact` 压缩区间正确。
