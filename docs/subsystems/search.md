# 搜索

> 状态：已定。`search: 'page'`（默认）注入独立 `/search` 搜索页；`native` 回退 Starlight 内置搜索弹窗。

[English](search.en.md) | 中文

## 页面与顶栏入口

- 独立路由 `/search`（含非根 locale 前缀路由）直连 Pagefind 1.6 索引（`pagefind.js`，`createInstance({ basePath: bundlePath, noWorker: true })`），不引入默认 UI 包；模块若提供 `createInstance` 则创建独立实例，否则复用模块默认实例。
- `StarlightPage` front matter 保持 `template: "splash"`、`pagefind: false` 与 `description: labels["folio.search.description"]`；根容器 `#folio-search-root` 带 `data-pagefind-ignore`，因此搜索 UI 不进入自身索引。
- 表单上方新增可见页头 `<header class="folio-search-header">`：`h1.folio-search-title` 显示 `labels["folio.search.title"]`，`p.folio-search-lead` 显示 `labels["folio.search.lead"]`。`template: "splash"` 只影响 Starlight 外层模板，不会隐藏这段页面自绘标题。
- 根容器保留 `lang={localeCtx.lang}`、`dir={localeCtx.dir}` 与按 locale 键控的 `transition:persist`（键为 `` `folio-search-${localeCtx.code}` ``），并下发 `data-bundle-path`（`` `${baseUrl}/pagefind/` ``）、`data-lang`、`data-category-label`、`data-category-tree` 等配置和本地化词条。
- 顶栏入口 `components/Search.astro` 与 `/search` 路由必须同批发布；只搬按钮会得到 404。入口 href 由 `localizePath("/search", ...)` 生成，并优先回到 `sessionStorage` 中保存的同源搜索地址。

## DOM 契约

```text
#folio-search-root.folio-search-page.not-content
├── header.folio-search-header
│   ├── h1.folio-search-title
│   └── p.folio-search-lead
├── form#folio-search-form.folio-search-form[role="search"]
│   ├── label.sr-only[for="folio-search-input"]
│   ├── input#folio-search-input.folio-search-input[type="search"][name="q"]
│   └── button#folio-search-clear.folio-search-clear[type="button"][hidden]
└── .folio-search-layout
    ├── #folio-search-filter-panel.folio-search-filter-panel[hidden]
    │   └── details.folio-search-filter-details[open]
    │       ├── summary.folio-search-filter-summary
    │       └── #folio-search-filters.folio-search-filters
    └── .folio-search-main
        ├── #folio-search-active-filters.folio-search-active-filters[hidden]
        ├── p#folio-search-status.folio-search-status[role="status"][aria-live="polite"]
        ├── ol#folio-search-results.folio-search-results
        ├── p#folio-search-empty.folio-search-empty[hidden]
        └── button#folio-search-more.folio-search-more[type="button"][hidden]
```

结果项为 `li.folio-search-result`，内部是 `.folio-search-result-card` 容器：

- 主命中为 `<a class="folio-search-result-link">`，含 `.folio-search-result-title`（标题经 `escapeHtml` 转义）与 `p.folio-search-result-excerpt`（Pagefind 返回的、已预转义并带 `<mark>` 高亮的摘要，原样插入）。
- 若 `item.sub_results` 中存在规范化（去掉尾部 `/`）后不等于主页面 URL 的小节命中，会在主链接下方追加 `<ul class="folio-search-subresults">`，最多渲染 `MAX_SUB_RESULTS = 3` 条 `.folio-search-subresult`（标题经转义，摘要同样使用 Pagefind 预转义 HTML）。
- 每次翻页向 `ol` 末尾追加切片；重新搜索时清空列表并把 `state.shown` 归零。

## 查询与状态

- 输入防抖 `DEBOUNCE_MS = 220` ms；表单 `submit` 清除防抖计时器并立即搜索；输入框按 `Esc` 或点击清除按钮时清空输入、聚焦输入框并立即重搜。
- `runSearch` 每次递增 `state.token`，异步获取实例、返回搜索结果或批量取回 `r.data()` 后都会校验 token；不一致就丢弃旧响应，快速连续输入不会被过期结果覆盖。`astro:before-swap` 也会清理防抖计时器并递增 `state.token` 使在途渲染失效。
- 分页大小 `PAGE_SIZE = 10`：首屏渲染前 10 条，「加载更多」按当前 token 追加下一页切片；`state.shown >= state.results.length` 时隐藏按钮。
- `syncUrlAndBack` 用 `history.replaceState` 同步地址栏：非空关键词写入 `?q=<trimmed>`，空关键词删除 `q` 参数；同时把当前的 `pathname + search`（即使已清空关键词）写入 `sessionStorage["folio-search-back"]`，写入失败静默忽略。顶栏入口 `syncSearchHref` 只在读到的值等于本语言 `/search` 基础路径或以 `${base}/`、`${base}?` 开头时采用该回跳地址；在 404 页还会按路径首段识别非根 locale 以拼出正确的本地化 `/search`。
- 当关键词 trim 后为空且没有任何筛选条件时，`runSearch` 不调用 Pagefind，直接清空结果、隐藏空状态与更多按钮并清空状态文案。有筛选条件但没有关键词时会执行纯筛选浏览（见下文）。
- 状态文案成功时取 `folio.search.resultCount` 替换 `{count}`（结果数）与 `{ms}`（耗时毫秒数，`Math.max(1, Math.round(...))`），过程中显示 `folio.search.searching`。零结果显示 `folio.search.empty`；索引加载或搜索异常时显示 `folio.search.unavailable`（开发模式下优先显示 `folio.search.devHint`）。
- Pagefind 实例按 `state.instLang` 缓存复用：语言切换时销毁旧实例（调用可选的 `inst.destroy()`）并重新按当前语言初始化，确保 `inst.init()` 前 `document.documentElement.lang` 与页面 locale 一致。由于根节点使用 `transition:persist`，`initSearchPage` 通过 `data-folio-search-init` 避免重复绑定监听器；再次进入页面时若语言变化则清空 `state.filters`、重新拉取筛选并搜索 `?q=`，若只有 `?q=` 变化则同步输入框并重搜。`initFilters` 使用独立的 `filterToken` 与 `root.isConnected` 守卫丢弃过期的筛选初始化结果。

## 分类筛选树

### 路径键与计数来源

递归树替换旧的「顶级 + 直接子分类 + 平铺 extras 药丸」结构：

- **树结构键**：服务端用 `buildCategoryIndex(folioConfig.categories.tree)` 构建索引，再递归遍历原始树生成 `{ path: entry.path, name: resolveCategoryName(node, localeCtx.lang), children }` 并通过 `data-category-tree` 下发。`entry.path` 是各段 `slugifySegment` 后的完整路径（如 `docs`、`docs/user`），与 `PageTitle.astro` 输出的 `<span class="sr-only" data-pagefind-filter="category">{catPath}</span>` 逐字一致。
- **祖先值写入文档索引**：`PageTitle.astro` 调 `resolveCategoryChainFromId(tree, docId, contentPrefix, site)` 取得 `[topLevel, ..., deepest]` 完整链并逐层输出 `data-pagefind-filter="category"` 隐藏 span（而不是只写最深一层）。因此一篇属于深层分类的文章同时携带其所有祖先分类路径作为 `category` 过滤值。
- **计数直接读取子树数**：`initFilters` 调用一次 `inst.filters()`，其中 `values = raw["category"]` 的 `values[node.path]` 已经是包含所有后代的子树文档数，渲染时**绝不把子节点计数相加**（否则每篇文章会被算 N 次祖先链长度次）。`count <= 0`（含 `undefined`）的节点直接过滤掉；若某节点本身可见但其下没有任何计数大于 0 的子节点，则不创建子 `<ul>`，改为渲染等宽占位 `.folio-search-cat-spacer`。
- **面板开合与响应式**：筛选面板初始 `hidden`，`inst.filters()` 非空且渲染出至少一个分组后去掉 `hidden`；若筛选请求失败或没有任何非空分组，保持隐藏。外层 `<details class="folio-search-filter-details">` 在桌面初始 `open`；首次初始化时若 `matchMedia("(max-width: 49.99rem)")` 命中则改为收起，并写入 `data-folio-mobile-set="1"` 防止后续重渲染覆盖用户操作。宽屏 `>=50rem` 时，只要面板可见，`.folio-search-layout` 就切换为 `15.5rem minmax(0, 1fr)` 网格，左侧筛选面板 sticky（顶部偏移 `calc(var(--sl-nav-height, 4rem) + 1rem)`）。
- `category` 以外的其他 Pagefind 过滤分组仍渲染平铺 `.folio-search-chip` 按钮（`aria-pressed` 同步选中态，跳过 `count <= 0` 的值），类名保持 `folio-search-filter-group` / `folio-search-filter-chips`。

### 递归结构与三态交互

分类组包在 `.folio-search-filter-group` 中，标题文本为 `data-category-label`（`folio.categories.title`），根列表为 `<ul class="folio-search-cat-tree">`，子列表为 `<ul class="folio-search-cat-children">`。每行 `.folio-search-cat-row` 由展开按钮（或占位 span）与分类 chip 按钮两部分组成，两者职责严格分离：

- **展开/收起 caret 按钮**：仅当该节点存在非空子列表时渲染 `<button type="button" class="folio-search-cat-toggle" aria-expanded="..." aria-label="<节点名>">`（内含旋转的 caret SVG）。子列表初始 `hidden` 取决于 `hasSelectedInside(node.path, selected)`：当前选中集合包含该节点自身或其严格后代路径时展开，否则收起（首次进入通常为空集合，故嵌套 `<ul>` 默认收起）。点击 caret 只翻转 `aria-expanded` 与子列表 `hidden`，不改变选中项、不触发搜索。
- **选择 chip**：`<button type="button" class="folio-search-chip folio-search-cat-chip" role="checkbox" aria-checked="..." data-state="..." data-folio-cat-chip="1" data-filter-group="category" data-filter-value="<完整路径>">`，内部为转义后的本地化名称与 `.folio-search-chip-n` 子树计数。点击 chip 只把该 `path` 加入或移出 `state.filters.category`（不自动连带选中/取消后代或祖先），随后同步三态、重绘已选筛选条并执行 `runSearch(root, state.term)`。
- **三态同步**：`syncCategoryTriState` 读取 `state.filters["category"]`（`selected` 集合）逐个更新所有分类 chip：

| `data-state` | `aria-checked` | 条件 | 视觉样式 |
| --- | --- | --- | --- |
| `all` | `"true"` | `selected.has(path)`（路径本身在选中集合中） | 强调色边框与淡色底，前置小方框实心填充 |
| `some` | `"mixed"` | 路径本身未选中，但存在严格后代 `p !== path && p.startsWith(path + "/")` 在选中集合中 | 半透明强调色边框，前置小方框绘制强调色横杠 |
| `none` | `"false"` | 自身和严格后代均未选中 | 默认边框，前置空方框 |

- **已选筛选条与清除**：结果区上方的 `#folio-search-active-filters` 汇总所有非空分组的选中值；分类值优先显示 `collectCategoryNames` 映射出的本地化名称（找不到映射时显示原始路径）。每个 `.folio-search-active-chip` 带 `×` 删除按钮，点击调用 `removeFilterValue`（对 `category` 分组同步三态并从数组移除单个值，数组清空后删除整个分组键）。末尾的 `.folio-search-active-clear` 按钮（文案取 `data-clear-label`，即 `folio.search.clear`）调用 `clearAllFilters` 清空全部分组筛选、重置三态和普通 chip 的 `aria-pressed` 并重搜。`state.filters` 为空时整个筛选条设 `hidden`。

### Pagefind 过滤查询

过滤分组键固定为 `CATEGORY_GROUP = "category"`，内存中的 `state.filters` 形状为 `Record<string, string[]>`（例如 `state.filters.category` 保存选中的完整分类路径数组）。传给 Pagefind 前必须由 `activeFilterObject()` 包装：

- 每个非空值数组转换为 `{ [group]: { any: [...values] } }`，没有任何非空分组时返回 `undefined`；调用形式为 `inst.search(trimmed || null, filters ? { filters } : {})`。所以只有选中分类、输入框为空时也会传入 `null` 查询词加 `filters` 正常返回子树结果。
- 同一分组内必须使用 `{ any: [...] }`（Pagefind OR 语义），绝不能把原始字符串数组直接作为某个分组的 filter 值——Pagefind 会把字符串数组解释为 AND 交集，多选几个分类几乎必然得到零结果。
- 由于每篇文章都带有全部祖先路径的 `category` 值，只选中一个父路径（无需同时选中其所有子路径）就能匹配整个子树；父子路径同时选中时 Pagefind 对结果按文档去重，而 `inst.filters()` 显示的原始计数不受当前选择影响。

## 顶栏 Search 组件契约

`components/Search.astro`（对应 BrushUp `121db7d2` 移植）的顶栏按钮是一个 `<site-search>` 包裹的 `<a class="folio-search-link">`（不用 Starlight 原生 modal `<button>`），内含搜索 SVG、`<span class="folio-search-txt">` 文案和 `<kbd class="folio-search-kbd">` 快捷键提示（`data-folio-search-mod` 修饰键 `<kbd>` 加固定字母 `K`）。

- **断点与宽度**：默认 `.folio-search-link` 为正方形按钮（宽高均为 `var(--folio-ctrl-h, 2.25rem)`，居中），`.folio-search-txt` 与 `.folio-search-kbd` 都是纯 CSS `display: none`。因此在 `<50rem` 手机和 `50–72rem` 平板区间都只显示单个搜索图标按钮，避免在平板宽度挤压标题/TOC 胶囊与右侧工具组。只有 `@media (min-width: 72rem)`（与桌面 TOC 断点对齐）才把链接改为 `inline-size: 11.5rem`、`justify-content: flex-start`、`padding: 0 0.65rem`，并将 `.folio-search-txt` 设为 `display: block`、`.folio-search-kbd` 设为 `display: inline-flex; margin-inline-start: auto`。
- **内联平台检测脚本**：`<script is:inline data-astro-rerun>` 中的 IIFE 只查找当前 DOM 的 `site-search a.folio-search-link` 与 `[data-folio-search-mod]`：按 `navigator.platform` 是否匹配 `Mac`/`iPhone`/`iPod`/`iPad` 把修饰键文本设为 `⌘`（Apple）或 `data-folio-ctrl` 值（非 Apple），并把链接的 `aria-keyshortcuts` 设为 `Meta+K` 或 `Control+K`。它**不再注册任何 `window` keydown 监听器**，也不再通过内联 `style.display` 控制快捷键显隐——显隐完全交给 CSS，视图过渡不会把快捷键卡在 `display: none`。
- **模块脚本快捷键**：模块 `<script>` 保留模块级 `let kbdBound = false` 守卫，`bindSearchShortcut` 只注册一次 `window` 的 `keydown` 监听（`Meta+K` 或 `Control+K`，`e.key.toLowerCase() === "k"`），并**在每次事件触发时才查询**当前文档中的 `site-search a.folio-search-link` 后调用 `link.click()`。即使 `site-search` 随换页被替换，监听器也无需重绑且不会随导航次数累积；`bindSearchShortcut` 每次运行都会先调用 `syncSearchHref()` 更新回跳 href。

## 样式

- 搜索页动态生成的结果、筛选树与已选筛选 chip 都没有 Astro scoped 属性，因此搜索页样式使用 `<style is:global>`；组件生成的类名统一以 `folio-search-` 为前缀（通用 chip 样式与 `category` 树专用类分开）。
- 已选分类 chip 的 `::before` 绘制前置状态小方框，`.folio-search-cat-children[hidden]` 显式设置 `display: none !important`；同理 `.folio-search-active-filters[hidden]` 显式 `display: none !important`，以及折叠面板用 `.folio-search-filter-details:not([open]) .folio-search-filters { display: none; }`，防止全局 flex/grid 规则压过原生 `hidden` 或 `<details>` 语义。
- 顶栏 `.folio-search-link` 样式包在 `@layer starlight.core` 中，背景、边框和文字取自 `--sl-color-*` 与 `--folio-radius-control`，保持全站表面一致。

## 与侧栏外置和 SEO 的关系

- `perf.sidebarLazy` 与搜索筛选无关，但同属搜索/抓取可发现性边界：开启后插件注入预渲染的 `/sidebar-data.json`（紧凑 JSON，以 SHA-256 摘要作为 `?v=` 版本参数与 `ETag`，支持 `304`，`Cache-Control: public, max-age=3600, stale-while-revalidate=86400`），同时注入的 `/robots.txt` 自动追加 `Disallow: <base>/sidebar-data.json` 防止爬虫把侧栏 JSON 当正文抓取（详见 [插件子系统](plugin.md)）。搜索页自身不请求 `/sidebar-data.json`。
- `/search` 的 `<meta name="description">` 固定取 front matter 中的 `labels["folio.search.description"]`，不随 `seo.aggregateDescriptions` 改写；`seo.aggregateDescriptions`（默认 `true`）的聚合描述用于 `/categories`、`/archives`、`/tags` 等聚合页（见 [分类子系统](categories.md)）。页面可见的引导语则使用独立的 `labels["folio.search.lead"]`，不要把可见 lead 与 meta description 混为一谈。
- 分类筛选只过滤已进入 Pagefind 索引的文档值；分类页本身 `pagefind: false` 且有 `data-pagefind-ignore`，不会作为搜索结果出现在分类子树中。

## 验收

- 页面在 `template: "splash"` 下仍显示可见 `<h1>` 与 lead 段落，且源码 `pagefind: false`；跨语言切换后根节点 `transition:persist` 键随 locale 变化并重建对应语言的 Pagefind 实例。
- 连续快速输入 10 次后最终结果只对应最后一次输入；`?q=` 预填、`Esc` 清空、清除按钮、顶栏入口回到上次搜索地址四条路径均可用。
- 构造四级分类树：默认只展开包含选中路径的分支，未选中分支收起；caret 只展开/收起不触发搜索，chip 勾选后 `data-state` 与 `aria-checked` 三态正确，父路径 `inst.filters()` 计数等于子树文档数而非子节点之和。
- 不输入关键词只勾选一个父分类，能通过 `{ category: { any: [...] } }` 返回整个子树的文档；多选兄弟分类得到并集而非零结果；移除单个已选 chip 和点击「清除」都立即重搜。
- 在 `60rem` 平板宽度下顶栏搜索只显示正方形图标按钮且不与 TOC 胶囊挤压；在 `>=72rem` 桌面宽度下展开为 `11.5rem` 宽输入框样式并显示正确的 `⌘K` 或 Ctrl+K 提示，连续换页后快捷键只触发一次跳转。
