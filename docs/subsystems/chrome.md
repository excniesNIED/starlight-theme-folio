# Chrome（外壳与导航）

> 状态：已定。覆盖顶栏、侧栏、页内目录、标题区、阅读提示、前后页、相关推荐、页脚、全局 Toast、浏览器提示挂载点，以及跨组件统一的卡片阴影与悬停契约。

[English](chrome.en.md) | 中文

## 职责

- **Head**：将 `<meta name="theme-color">` 置于预绘制内联 `bootstrapScript` 之前，由预绘制脚本同步写入主题、`data-mode`、代码主题、表格显示模式、字体、字号与阅读布局属性并标记 `data-folio-prefs-ready`；加载 `<ClientRouter />`；按页内容按需注入 `styles/mathml.css`（默认）或 `katex.min.css`；输出去重标题、结构化 OG/社媒标签、JSON-LD、RSS/Markdown 可发现性标签与 `ai-content-policy`；可选启用 `langPref` 语言偏好重定向；只 preload 本地随包的 Maple Mono Regular WOFF2。
- **Header、PageFrame、MobileMenuToggle 与 LanguageSelect**：渲染站点标题、可配置顶栏导航 `nav`、窄屏标题与 TOC 胶囊无缝切换、可选折叠答案三态按钮、仅在存在侧栏时显示的抽屉切换钮、搜索入口、社交图标、阅读设置、`ThemeSelect`，以及覆写后的**仅图标自定义下拉 `LanguageSelect`**（消除 Windows 原生蓝白 `<select>`）。`PageFrame` 与 `MobileMenuToggle`（配合 `lib/mobile-nav.ts`）在 `<50rem` 窄屏显式通过 `html[data-folio-mobile-nav="open"]` 驱动移动导航抽屉与 `.main-frame` 焦点陷阱（`inert`），避免 iOS Safari 原生 Popover 冲突。`PageFrame` 还在 `.page` 外层按 `compat.browserNotice` 挂载 `<BrowserNotice />`。
- **Sidebar 与 SidebarSublist**：左侧目录树支持桌面端折叠持久化（`folio-sidebar-collapsed`）与无左栏布局下的桌面原生 `popover` 抽屉（由 `syncDesktopDrawerPopover` 统一管理）；目录组图标改用 `?url` 外置 SVG，消除内联重复；分类镜像链接配合 `data-folio-mirror` 处理当前项高亮（详见 [多级分类](categories.md)）。
- **BlockToc 与 MobileTableOfContents**：右栏块级目录支持连续可见区间高亮、目录折叠持久化（`folio-toc-folded`）、返回顶部与 `tocCompact` 压缩；移动端第二行目录条置空（`--sl-mobile-toc-height: 0rem` 在 `<72rem` 生效），由顶栏胶囊接管。顶栏胶囊与右栏「本页目录」标题行都带阅读进度环（纯展示 SVG 组件 `TocProgressRing.astro`）：顶栏胶囊内手机（`<50rem`）只显示 16px 进度环、平板（`50–71.99rem`）显示 18px 进度环加整数百分比；右栏标题行改为左侧进度环加标题、右侧整数百分比的左右分布布局。顶栏搜索按钮在 `<72rem` 也只显示单图标，避免挤压 TOC 胶囊（见 [搜索](search.md)）。
- **PageTitle**：支持 Notion 风格 `cover` 视差封面图（滚动驱动动效全部使用 longhand）、带 `transition:animate="initial"` 的 `<h1>`、副标题、BrushUp 风格分裂操作按钮（打印 / 复制与下载 Markdown / 「问问 AI」Web 与 Agent 双 Tab 菜单 / MCP 入口，按 `printable`、`geo.rawMarkdown` 与 `geo.mcp` 门控）以及 `copyable: false` 禁复制守卫；并在可见区输出祖先链 `data-pagefind-filter="category"` 隐藏 span 供搜索过滤。
- **MarkdownContent 与 ReaderTip**：包装 Starlight 正文，按需提供可关闭阅读提示、题目标题折叠作用域与加密门。
- **Pagination、RelatedPosts 与 Footer**：`Pagination` 与 `RelatedPosts` 使用单外框圆角卡片（文档页相关推荐采用 URL + IDF 标签 + 分类层级 + 近期度混合打分与构建期确定性高度配对、零 JS 渲染；404 页按需加载 `lib/url-prediction.ts` 实现 URL 预测、「最可能」`ink` 徽标与 1/2/3 列子分类推荐网格），以及支持 `copyright`、动态年份同步、`poweredBy` 和延迟 Umami 统计的 2×2 页脚。`Footer.astro` 在 `adsense` 配置存在时还负责调用共享 AdSense 加载器。

## 视觉统一与卡片悬停

本轮视觉统一（BrushUp `95ed3574` 与 `b3ef34eb` 同步）以微阴影令牌、克制的悬停底色和虚线下划线把 Chrome、推荐卡片、分类组件与链接卡片收拢到同一套语言。

### 阴影与圆角令牌

`styles/palette.css` 定义微阴影来源：`--folio-pill-shadow` 在暗色方案下为 `0 1px 2px hsla(40, 20%, 4%, 0.35)`，在 `:root[data-mode="light"]`（`gray`、`green`、`cream`）下为 `0 1px 2px hsla(40, 20%, 20%, 0.08)`；`--folio-card-shadow` 指向 `var(--folio-pill-shadow)`。组件统一写作 `box-shadow: var(--folio-card-shadow, none)`（胶囊小件用 `var(--folio-pill-shadow, none)`），从而亮色纸面只留极淡贴合感、暗色纸面不会溢出重阴影。

### 文本链接悬停契约

- `styles/chrome.css` 先用 `.folio-site-nav a:not(.current)`、`.sidebar-content a`、`.folio-toc-item`、`.folio-footer-link`、`.folio-footer-brand` 等规则去掉非正文链接默认下划线，悬停只把颜色变为 `var(--sl-color-text-accent)`。
- 真正的**强调色加虚线下划线**规则通过 `html` 前缀提高优先级，精确限定在以下选择器并排除当前激活项与图标/胶囊控件：

  | 区域 | 选择器条件（均叠加 `:hover`） |
  | --- | --- |
  | 顶栏站点导航 | `.folio-site-nav a:not(.current):not([aria-current="page"])` |
  | 左侧目录 | `.sidebar-content a:not([aria-current="page"])` |
  | 右侧 TOC 项 | `.folio-toc-item:not([data-folio-active="true"]):not([aria-current="true"])` |
  | 顶栏窄屏 TOC 胶囊内列表 | `.folio-htoc-list a:not([aria-current="true"])` |
  | 页脚链接与品牌文字 | `a.folio-footer-link`、`a.folio-footer-brand` |

  命中后统一写入 `color: var(--sl-color-text-accent)`、`text-decoration-line: underline`、`text-decoration-style: dashed`、`text-underline-offset: 4px` 与 `background-color: transparent`。带 `.current` 或 `aria-current` 的当前项、`data-folio-active="true"` 的 TOC 项、页脚社交图标链接以及图标按钮不参与这条虚线规则。

### Pagination、RelatedPosts 与 404 分类卡片

- **`.pagination-links`**：单外框网格（默认 1 列，`>=48rem` 为 2 列），`overflow: hidden`、1px `gray-5` 边框、`--folio-radius-xl` 圆角，并加上 `box-shadow: var(--folio-card-shadow, none)`；内部 `a[rel="prev"]`/`a[rel="next"]` 保持 `box-shadow: none`，相邻项用发丝分隔线分隔，`.link-title` 单行省略。分页按钮自身悬停仍保留 `background: var(--sl-color-gray-6)` 反馈（不套用 RelatedPosts 的透明悬停规则）。
- **RelatedPosts（`.folio-related`）**：外框 `.folio-related__card` 使用 `var(--folio-card-shadow, none)` 阴影；`.folio-related__link` 在 `:hover` 和 `:focus-visible` 下显式 `background: transparent`（不再出现 gray-6 悬停底块），只把文字变为强调色，并让 `.folio-related__name` 显示偏移 4px 的虚线下划线。推荐卡片标题 `.folio-related__name` 与摘要 `.folio-related__desc` 仍保持 2 行 `-webkit-line-clamp: 2` 截断；网格在 `>=48rem` 为 2 列、奇数末项跨满整行。
- **404 子分类网格（`.folio-404-cats`）**：外框 `.folio-404-cats__grid-card` 使用同样的微阴影，内部 1/2/3 列网格（`data-cols` 控制列数，5 项时末项跨 2 列、7 项「查看全部」跨整行）保持发丝边框；`.folio-404-cats__link` 悬停背景改为 `transparent`，名称 `.folio-404-cats__name` 单行省略并加偏移 4px 的虚线下划线。
- **打印去阴影**：`styles/chrome.css` 的 `@media print` 对 `.pagination-links`、`.folio-related__card`、`.folio-404-cats__grid-card` 统一设置 `box-shadow: none !important`。CategoryCard、CategorySubTree、PostRows 的打印去阴影见 [多级分类](categories.md)，独立打印壳内部规则见 [打印导出](print.md)。

### 链接卡片单行省略与悬停表面

`styles/kit.css` 中 `GitHubCard`、`BilibiliCard` 与 Starlight `.sl-link-card` 共享卡片外框：1px `gray-5` 边框、`--folio-radius-md`（8px）圆角、`var(--sl-color-bg)` 底，并统一改为 `box-shadow: var(--folio-card-shadow, none)`。这三类链接卡片的悬停表面仍是暖灰微浮底（`color-mix(in srgb, var(--sl-color-gray-6) 65%, var(--sl-color-bg))`）加 `color-mix` 55% 强调色边框——这与 RelatedPosts 的透明悬停是有意区分的两条规则。

文本截断本轮收紧为单行省略，取代原先的任意换行或 2 行 clamp：

- **GitHub 链接卡片**：仓库名 `.folio-github-card-name`（`owner/repo`）从 `overflow-wrap: anywhere` 改为 `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`；简介 `.folio-github-card-desc` 从自然换行改为同样的单行省略（空简介仍 `:empty` 隐藏）。
- **Bilibili 链接卡片**：标题 `.folio-bili-card-title` 从 `overflow-wrap: anywhere` 改为单行省略；简介 `.folio-bili-card-desc` 从 `display: -webkit-box` 加 `-webkit-line-clamp: 2` 改为 `display: block` 单行省略；UP 主昵称容器 `.folio-bili-card-up > span` 补上 `min-width: 0` 与单行省略（头像固定 `1.125rem` 圆形不被压缩）。
- **`.sl-link-card`**：外框阴影与悬停底色随上面共享规则更新，但其内部 `.title` 规则仍保留 `overflow-wrap: anywhere` 自然换行、`.description` 也仍是普通块文本；不要把 GitHub/Bilibili 的单行截断误套到 `.sl-link-card` 标题上。

## 阅读布局门控与切页同步

布局偏好的修复（BrushUp `29289303` 同步）解决两件事：SSR 裸 HTML 在 JS 执行前被 CSS 提前隐藏侧栏，以及慢网络下 ClientRouter 切页后主题/布局短暂或永久回落为默认暗色/默认布局。

### `data-folio-prefs-ready` CSS 门控

`styles/layout.css` 把依赖 JS 计算结果的**列幽灵占位、隐藏与列宽回收**规则全部加上 `html[data-folio-prefs-ready]` 前提：

- `@media (min-width: 50rem)` 下，左侧/右侧幽灵隐藏规则变为 `html[data-folio-prefs-ready][data-folio-ghost~="left"] .sidebar-pane` 与对应的 `right` / `.right-sidebar-container`（`visibility: hidden`）。
- 通过 `data-folio-columns` 直接 `display: none !important` 隐藏左右侧栏，以及非左列时把 `--sl-content-inline-start` 归零（列回收）的规则，选择器同样全部带上 `html[data-folio-prefs-ready]`。
- 平板断点（`50rem` 至 `71.99rem`）下 `data-folio-layout="no-nav"` 把右栏 TOC 提升为固定右栏的整组规则（`.main-frame` 的 `padding-inline-end: 15rem`、`.right-sidebar-container`、`.right-sidebar-panel`、`.right-sidebar` 定位与宽度）也全部以 `html[data-folio-prefs-ready][data-folio-layout="no-nav"]` 开头。

因此在预绘制或模块脚本尚未运行的裸 SSR HTML 上，没有 `data-folio-prefs-ready` 属性，浏览器绝不会根据未就绪的 `data-folio-columns`/`data-folio-ghost` 隐藏任何侧栏。注意页头区域显隐（`data-folio-header`）与正文宽度档位（`data-folio-width`）属于纯声明属性，不在本轮 `prefs-ready` 门控范围内；手动添加 `data-folio-prefs-ready` 会提前激活隐藏规则，站点自定义 CSS 不应绕过该属性。

### JS 属性写入与预绘制兜底

- `lib/reader-prefs.ts` 的 `applyAll(doc, innerWidth, ...)` 在调用 `applyThemeOnly`（写入 `data-theme`、`data-mode`、主题色 meta 与代码主题）以及布局、表头、表格、宽度、`columns`/`ghost`/`drawer` 属性后显式执行 `root.setAttribute("data-folio-prefs-ready", "1")`，再写入 `--folio-w-wide`、`--folio-w-full`、字号和段落间距变量。`applyViewport(doc, innerWidth, ...)` 只重算宽度、`columns`/`ghost`、`drawer` 与宽度控件可见性，也同样写入 `data-folio-prefs-ready="1"`（它不改动 `data-theme`）。两者都由根属性表达最终计算结果，与 CSS 门控精确配套。
- `Head.astro` 的内联 `bootstrapScript` 内含不依赖模块加载的 `applyPrefs(doc)`：它在首屏立即对 `document` 执行一次，同步主题、`data-mode`、代码主题、`meta[name="theme-color"]`、中/西文字体属性与非阻塞字体 stylesheet、布局/表头/表格/宽度/列属性，并在设置抽屉与列回收相关属性前写入 `data-folio-prefs-ready="1"`。
- 防慢网络竞态的换页钩子由 `window.__folioHeadPrefsBound` 守卫只注册一次：在 `astro:before-swap` 中当 `event.newDocument` 存在时立即调用 `applyPrefs(event.newDocument)`，让新文档在 DOM 替换前就已带上正确的 `data-theme`、`data-mode` 和布局属性；在 `astro:after-swap` 中对当前 `document` 再调用一次 `applyPrefs(document)`，兜住模块脚本初始化时序晚于交换的时刻。
- 组件模块侧还有第二道保险：`ThemeSelect.astro` 在 `astro:before-swap` 对 `event.newDocument` 调用 `applyAll` 并包装 `event.swap`（在原始 `swap()` 之后立即对 `document` 执行 `applyAll`），同时在 `astro:after-swap` 再执行 `applyAll` 和菜单初始化。内联脚本与模块脚本双保险共同防止慢网络下偶发主题回落暗色或布局重置。主题扫过动效的打断与 420ms 时长契约见 [主题选择与阅读设置](theme-select.md)。

## 全局 Toast 与浏览器提示挂载

### Toast 视觉与层级令牌

`styles/toast.css` 在插件 `folioCss` 列表中全局注入（位于 `tables.css` 之后），负责所有 `.folio-toast*` 表面，无需单个页面自行引入：

- 栈容器为 `<ol class="folio-toast-stack not-content" data-folio-toast-stack aria-live="polite" aria-atomic="false">`，挂载到 `document.body`，默认固定于右下角（`inset-inline` 方向为 `right: 16px; bottom: 16px`），宽度 `min(360px, calc(100vw - 28px))`，`z-index: 10050`，栈本身 `pointer-events: none`、单条 `.folio-toast` 恢复 `pointer-events: auto`；空栈 `:empty` 时 `display: none`。
- 顶层层级提升：`lib/kit/toast.ts` 在环境支持 `showPopover`/`hidePopover` 时为栈元素设置 `popover="manual"`，通过先隐藏再显示的重新入顶层层级逻辑把非空通知栈保持在 top layer（不受页面其他高层级浮层遮挡），空栈时隐藏 popover；不支持原生 popover 的环境回退到固定定位加高 z-index。
- 卡片外观使用 `--sl-*` 与 `--folio-*` 令牌：1px 边框由 `--folio-toast-accent` 与 `--sl-color-gray-5` 做 24% `color-mix`，圆角 `var(--folio-radius-lg, 16px)`，背景为 5% 强调色与 `--sl-color-bg` 混合，文字 `var(--sl-color-fg)`，常态阴影 `box-shadow: var(--sl-shadow-md, ...)`。展开栈（`.folio-toast-stack.is-expanded`）以及未展开态下单条的 `:hover`/`:focus-within` 把阴影升级为 `var(--sl-shadow-lg, ...)` 并做 `-2px` 上移。`--folio-toast-accent` 按变体取色：`is-default`/`is-primary` 用 `accent`，`is-success` 用 `green`，`is-warning` 用 `orange`，`is-danger` 用 `red`。
- 层叠位移、缩放、透明度与饱和度通过 `--folio-toast-stack-*` 自定义属性驱动；`prefers-reduced-motion: reduce` 下关闭卡片过渡和进度条动画；`@media print` 对 `.folio-toast-stack` 设置 `display: none !important`。通知的编程接口（`addToast`、`emitToast` 等）从包根入口导出。

### `<BrowserNotice />` 挂载点与生命周期

组件内部选项、浏览器探测算法和下载列表细节见 [插件子系统](plugin.md)；在 Chrome 层契约关注挂载位置与切页清理：

- **挂载位置**：`PageFrame.astro` 在 Starlight 外壳的 `.page` 容器之外、作为其兄弟节点渲染 `{folioConfig.compat.browserNotice && <BrowserNotice />}`（不走 `PageFrame` 的 `/print/...` 等独立壳不挂载此组件）。`BrowserNotice.astro` 自身再检查一次 `folioConfig.compat.browserNotice`，开启时输出 `.folio-browser-notice.not-content[data-folio-browser-notice-root]` 宿主。
- **宿主内容**：SSR 宿主本身不输出 `<dialog>`，而是放置本地化 `data-label-*` 文案、一组 `<template data-folio-browser-icon="...">` SVG `<use>` 图标模板，以及兜底的 `.folio-browser-fallback` 按钮。`<dialog>`、下载链接区与遮罩由 `lib/browser-notice.ts` 的命令式初始化函数 `initFolioBrowserNotice(root)` 按需创建并挂到 `document.body`，从而避免 ClientRouter 交换时出现重复对话框。`.folio-browser-fallback` 默认 `display: none !important`，只在 `@supports not (color: color-mix(in srgb, red, red))` 的旧浏览器中显示为右下角固定帮助入口。
- **去重与清理**：`BrowserNotice.astro` 脚本用 `cleanups: Map<HTMLElement, () => void>` 记录每个已初始化宿主；`mountRoots()` 先遍历 map 对不再 `isConnected` 的宿主调用幂等 cleanup 并移除记录，再只为尚未记录的当前 DOM 宿主执行初始化。它在初次执行和 `astro:page-load` 时运行 `mountRoots()`，并在 `astro:before-swap` 清理残留的 `dialog[data-folio-browser-dialog]` 与 `[data-folio-browser-backdrop]`。组件没有为宿主节点另挂常驻 MutationObserver，断开宿主的幂等 cleanup 在上述 `astro:page-load` 扫描或下方实例内部的 `onPageLoad` 检测到 `!root.isConnected` 时执行。
- **组件内部清理**：`lib/browser-notice.ts` 返回的幂等 `cleanup` 负责移除 `astro:before-swap`/`astro:page-load` 监听器、清除复制成功计时器、解绑 Escape 键盘监听并移除对话框与遮罩 DOM。内部 `onBeforeSwap` 在任何 ClientRouter 交换前关闭对话框并移除这些节点；内部 `onPageLoad` 若发现 `!root.isConnected` 会立即调用 `cleanup()`，否则重新评估是否展示提示。因此换页和宿主节点断开两条路径都会完成清理，不会遗留游离 `<dialog>` 或全局键盘监听。

## 页脚统计与脚本加载

页脚为可配置 2×2 结构（`copyright`、带 `data-footer-year` 的动态年份同步、可选 `poweredBy` 和统计区），文案与词条全部经本地化函数处理，主题源码不硬编码站点 ID 或私有品牌名。Umami 统计能力集中在 `lib/umami-stats.ts`：

- `Footer.astro` 与 `FullscreenShell.astro` 共享 `scheduleFolioAnalytics` 脚本加载与 `trackFolioPageview` 虚拟 PV 上报。`trackFolioPageview` 以完整 `pathname + search` 去重（`window.__folioUmamiLastUrl`），在 Umami 脚本尚未就绪时缓存最新一条待发送 PV，待脚本加载后补发，解决 `history.replaceState` 状态更新不被 Umami 自动追踪的问题。`scheduleFolioAnalytics` 通过 `window.__folioUmamiPageLoadBound` 只注册一次 `astro:page-load` 监听来同步去重基线 URL。页脚展示数据由 `mountFolioFooterAnalytics` 按 `footer.analytics` 配置在入页时单次查询（带内存 `memoryCache` 与 `sessionStorage` 中 `folio-umami:` 前缀键的 TTL 缓存，无后台轮询），展示「浏览量」与「在线」指标，未取到数据时以占位符 `—` 呈现。
- **DOM 实际存在性修复**：`scheduleFolioAnalytics(scripts, websiteId = "")` 不再盲信模块级 `scheduledScriptKeys` 集合。`hasTrackingScriptInDom(src)` 遍历当前 `document.scripts`，检查 `data-folio-analytics-src` 属性、`el.src` 绝对地址或原始 `src` 属性是否匹配目标 URL：
  - 若 DOM 中已有该脚本，直接把键记入 `scheduledScriptKeys` 并跳过注入；
  - 若 DOM 中找不到脚本但 `scheduledScriptKeys` 还残留该键（例如节点被视图过渡或第三方脚本移除，或上次只标记了键却未真正插入节点），先删除陈旧键再重新加入待注入列表，使其能再次被创建；
  - 真正注入（`injectTrackingScripts`）与延迟回调执行前也会再次检查 DOM，避免同一帧并发调用重复插脚本。
- **禁用开关仍然生效**：只要 `localStorage.getItem("umami.disabled") === "1"`（`isAnalyticsDisabled()`），`scheduleFolioAnalytics` 直接跳过调度、`trackFolioPageview` 与 `injectTrackingScripts` 内部循环也立即返回，不注入脚本、不上报 PV。正常调度时机为 `window.load` 之后加浏览器空闲时段（`requestIdleCallback` `timeout` 2000ms，无该 API 时 `setTimeout` 1200ms 回退），脚本以 `defer` 注入 `document.head`（路径以 `/script.js` 结尾或包含 `/script.js?` 时额外挂 `load` 监听，先同步初始 PV 基线再补发排队的虚拟 PV）。
- **共享 AdSense 加载器**：`lib/umami-stats.ts` 还导出 `scheduleFolioAdSense({ client, scriptSrc })`（并从包根入口 `index.ts` 命名导出），`Footer.astro` 在 `folioConfig.adsense` 存在时调用它。该函数幂等且延迟注入：立即初始化 `window.adsbygoogle` 队列，跳过路径包含 `/print/` 的页面；同时核对 `window.__folioAdsenseScriptAdded` 标志与实际 DOM（`script[src*="adsbygoogle"]` 或精确匹配 `scriptSrc` 的 `<script>`），并用 `window.__folioAdsenseScheduled` 防止并发重复排队；脚本加载失败时重置两个标志并移除失败 `<script>` 节点，允许后续手动重试。

## 对外契约

- 所有组件 UI 文案统一走 `Astro.locals.t()` 或 `folioT()`，严禁在组件内写死单语界面句子（组件 props 默认值如 `latestLabel = "Latest"` 由路由传入本地化值覆盖）。
- 顶栏导航由 `nav` 选项注入，默认为空数组；多语言站自动在顶栏右侧显示 Folio 覆写的纯图标自定义下拉 `LanguageSelect`。
- 图标统一通过 `assets/icons/*.svg?url` 经 `iconHref()` 生成地址并配合 `<use href>` 引用，组件内不手写重复 `<path>` 路径。
- TOC 共用 `lib/toc.ts` 的 `buildTocEntries`：排除 `_top` 合成根，跳档时保留 5px 列留白，不画悬空引导线；滚动路径零 DOM 几何读取。阅读进度环与百分比由 `lib/toc-progress.ts` 统一驱动：按正文范围连续阅读进度计算（判定线为导航高度 `--sl-nav-height` 加 24px），被动 `scroll`、`resize` 与 `ResizeObserver` 合并进单个 `requestAnimationFrame`，滚动帧内只读 `scrollY` 不做几何读取；环弧 `stroke-dashoffset` 量化到 0.001px 且值不变不写 DOM，百分比只在整数变化时更新且与进度环同为 `aria-hidden`；`astro:before-swap` 清理会话监听，`astro:page-load`、`folio:content-unlocked` 与 `pageshow`（bfcache 恢复）重新挂载，`folio:prefs-changed` 只触发重测。
- 布局偏好规则只能依赖 `reader-prefs.ts` 或 `Head.astro` 写入的根属性；不要在组件里另起一套局部存储键或局部 `data-*` 属性去隐藏侧栏。
- Toast 类名（`.folio-toast-stack`、`.folio-toast`、`.folio-toast__*`）与阴影变量 `--sl-shadow-md`/`--sl-shadow-lg` 属于全局契约；自定义站点主题覆盖 `--sl-shadow-*` 时会同步改变 Toast 与下拉菜单阴影。

## 依赖

- `virtual:starlight/components/*`、`@astrojs/starlight/components/*`（`SidebarPersister`、`SidebarRestorePoint`、`MarkdownContent`、`StarlightPage`）。
- `virtual:starlight-theme-folio/config`、`lib/toc.ts`、`lib/reader-prefs.ts`、`lib/sliding-indicator.ts`、`lib/umami-stats.ts`、`lib/browser-notice.ts`、`lib/mobile-nav.ts`。
- `styles/palette.css`、`styles/layout.css`、`styles/chrome.css`、`styles/toast.css`、`styles/kit.css`（链接卡片共享段）、`styles/browser-notice.css`。

## 失败模式

- **丢弃 `LanguageSelect`**：自定义 Header 若漏掉 `LanguageSelect`，多语言站会失去语言切换入口。
- **动画简写**：在滚动驱动视差封面中使用 `animation` 简写会被 CSS 压缩器破坏，必须使用 longhand 属性。
- **未加 `transition:animate="initial"`**：会导致 Astro 为每个过渡名生成数 KB 内联关键帧 CSS；外链或 `_blank` 条目则不应挂 `transition:name`。
- **绕过 `data-folio-prefs-ready` 写侧栏隐藏**：自定义 CSS 若直接使用 `[data-folio-columns=...]` 而不加 `[data-folio-prefs-ready]`，会在 JS 未运行时提前隐藏 SSR 侧栏并引发布局跳动。
- **只信脚本加载布尔标记而不查 DOM**：在 SPA 交换中脚本节点可能已被移除，若像旧实现那样只检查内存 Set，Umami 永远不再注入；使用 `scheduleFolioAnalytics` 内置的 DOM 核对而非另写一套缓存标记。
- **在 SSR 宿主中直接写死 `<dialog>`**：会被 ClientRouter 交换复制成多个同 ID 对话框；沿用 `BrowserNotice` 的命令式单例与 `astro:before-swap` 清理。

## 验收

- 桌面（`>=72rem`）、平板（`50–72rem`）与手机（`<50rem`）三档断点下顶栏控件高度一致；平板和手机顶栏搜索保持单图标，窄屏 TOC 胶囊与侧栏抽屉正常开关。
- 非激活的顶栏导航、侧栏链接、TOC 项和页脚文字链接悬停呈强调色加 4px 虚线下划线，当前页链接、社交图标和图标按钮不出现多余虚线；`Pagination` 有微阴影而 RelatedPosts 和 404 分类链接悬停无 gray-6 底块。
- GitHub 仓库名/简介与 Bilibili 标题/简介/UP 主昵称在超长文本下均为单行省略号，不出现 2 行 clamp 或任意折行撑高卡片。
- 禁用或拦截客户端 JS 时查看裸 SSR HTML，侧栏与右栏 TOC 默认保持可见；模拟慢网络连续换页（包括深色改浅色或自定义 `no-nav` 布局后后退/前进），交换前 `event.newDocument` 已带正确 `data-theme`、`data-mode` 与布局属性，页面不闪回暗色或默认布局。
- 移除已注入的 Umami `<script>` 节点后再次触发 `scheduleFolioAnalytics`，脚本能重新插入；设置 `localStorage["umami.disabled"] = "1"` 后脚本注入与 PV 上报均被抑制。开启 AdSense 后连续换页只存在一个 AdSense 脚本节点，`/print/...` 页面不注入。
- 开启 `compat.browserNotice` 后宿主位于 `.page` 外；连续多次跨页导航 `body` 下最多只有一个浏览器提示 `<dialog>`，无残留遮罩或重复事件监听；打印预览中 Toast、分页、推荐与 404 卡片均无阴影或弹出残留。
