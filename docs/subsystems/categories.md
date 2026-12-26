# 多级分类

> 状态：已定。主题提供分类页、分类卡片、子分类树、链接挂载与 sidebar 分组能力，分类树与链接数据本身属于站点。

[English](categories.en.md) | 中文

## 数据形状

分类树由站点维护，递归层级不受三级限制（视觉样式按 `is-l2`、`is-l3`、`is-l4` 三档分层），`path` 段经 `slugifySegment` 规范化后与 `buildCategoryIndex` 生成的完整路径键对应。节点可声明 `translations` 本地化名称和 `redirectTo` 重定向目标；链接条目通过 `links` 选项挂载到完整分类路径，无需再建占位 Markdown 文章。

```ts
export interface FolioCategoryNode {
  name?: string;
  translations?: Record<string, string>;
  path: string;
  children?: FolioCategoryNode[];
  redirectTo?: string;
}

export interface FolioCategoryGroup {
  id: string;
  title: string;
  translations?: Record<string, string>;
  categories: string[];
  upcoming?: string[];
}

export interface FolioLinkEntry {
  id: string;
  title: string;
  href: string;
  category: string;
  aliases?: string[];
  target?: "_blank" | "_self";
  description?: string;
  translations?: Record<string, string>;
  pubDatetime?: string;
  tags?: string[];
  badge?: string;
  placement?: { sidebar?: boolean; category?: boolean; feed?: boolean };
  draft?: boolean;
}
```

`resolveCategoryName` 按语言精确键、小写完整标签、基础语言标签的顺序查找 `translations`，未命中时回退到 `name`（空字符串回退 `path`）。`redirectTo` 接受分类树完整路径或相对于父分类的兄弟段名（逐段经 `slugifySegment` 处理），目标必须是树中已知节点；链式重定向会跟随到最终非重定向节点，循环链、断链与自指向在解析时返回 `undefined`。

文章归属仍由 `resolveCategoryFromId` 对剥离 locale 前缀和 `contentPrefix` 后的文档 id 做**最长前缀匹配**得到（忽略 `_` 前缀目录段、去掉末尾 `index`），与 front matter 分类字段无关；`resolveCategoryChainFromId` 返回从顶级到最深匹配节点的完整祖先链。未匹配到树节点的文章在分类列表解析中落到回退路径（默认 `{ path: "others", name: "Others" }` 且 `matched: false`），而分类路由和 `buildCategoryIndex` 只为树中显式配置的节点生成入口。

## 路由与重定向

| URL | 内容 |
| --- | --- |
| `/categories` | 一级分类总览：默认 `.folio-cats-grid` CSS 多列卡片，配置 `categories.groups` 时渲染分组板块 |
| `/categories/{l1}` 及下级路径 | 面包屑 + `<h1>` 与总数、子分支 `CategorySubTree`、当前分类直属条目区；无子分支时展示整个子树列表 |
| `/categories/{redirectPath}` | 不生成独立静态页面；由 Astro `redirects` 指向最终目标分类路径 |

实际挂载前缀取 `categories.basePath`（默认 `/categories`）并经 `localizePath` 本地化。插件在 `astro:config:setup` 合并三类重定向：链接 `aliases` 的 `getLinkAliasRedirects`、分类 `redirectTo` 的 `collectCategoryRedirects` 与宿主已有的 `config.redirects`，顺序为 `...linkRedirects`、``...categoryRedirects``、`...config.redirects`，因此宿主同名键优先。分类重定向会为每个非根 locale 额外生成 `/<locale><from>` 到 `/<locale><to>` 的映射；链接 `aliases` 只生成其字面路径映射，不自动补 locale 前缀。旧路径若既非链接 `alias` 也未配置 `redirectTo`，仍由站点自行负责。

`categories-branch.astro` 的 `getStaticPaths` 遍历 `getAllCategoryPaths`，但跳过带 `redirectTo` 的节点。分支页内的面包屑链接遇到重定向祖先时会改写为最终目标路径，子树中的重定向子分支则直接渲染成指向目标地址的链接行。分类页保持 `template: "splash"`、`pagefind: false`，页面根节点带 `data-pagefind-ignore`，正文不含 `data-pagefind-body`。文档与链接列表都会过滤掉 `draft`、`unlisted` 与 `template: "splash"` 页面，并按当前 locale、`contentPrefix` 与 `skipTopLevel` 收敛范围。

## CategoryCard 三态卡片

### 三种模式与视觉节奏

`CategoryCard.astro`（对应 BrushUp `6eaee919` 移植）按 `subs = subcats` 的数量三选一，不再截断为 8 枚药丸或 4 篇文章：

| 条件 | 渲染结构与行为 |
| --- | --- |
| `subs.length >= 5`（`CHIP_MIN = 5`） | `ul.folio-cat-card__subs.folio-cat-card__subs--chips`（`data-folio-sub-chips`）flex-wrap 胶囊列表；每个 `li.folio-cat-card__chip[data-folio-sub]` 只显示子分类名，高 `var(--tile-row)`，药丸带边框、`--folio-pill-shadow` 阴影和单行省略标签 |
| `1–4` 个子分类 | `ul.folio-cat-card__subs.folio-cat-card__subs--rows` 纵向排列全宽圆角描边行，高 `var(--tile-row)`；左侧 `.folio-cat-card__sub-name` 单行省略，右侧 `.folio-cat-card__sub-count` 显示本地化计数，`sub.isExternal` 时附 `iconHref("external-link")` 小图标 |
| `0` 个子分类 | `<ol class="folio-cat-card__posts">` 展示 `posts.slice(0, 3)` 最多 3 条最新条目；每行 `var(--tile-row)` 高，含 `01`、`02`、`03` 两位序号 `.folio-cat-card__post-idx`（`aria-hidden="true"`）、单行省略标题、可选外部链接图标与可选 `.folio-cat-card__post-date`（`post.dateLabel`）；相邻行用 `li + li::before` 在 6px 间隙正中画 1px `var(--sl-color-hairline)` 细分隔线 |

卡片根元素为 `<Tag class="folio-cat-card not-content">`：`as` 默认 `"article"`，放进分组 `<ul>` 时传 `"li"`。核心节奏变量为 `--tile-row: 2.375rem`（38px）与 `--tile-gap: 0.375rem`（6px），卡片自身 flex 纵向间距 `0.625rem`，内边距 `0.875rem 1rem 0.75rem`，圆角 `var(--folio-radius-lg, 12px)`，背景 `transparent`，阴影 `box-shadow: var(--folio-card-shadow, none)`，打印时 `box-shadow: none !important`，悬停时描边变为强调色。标题 `.folio-cat-card__title` 单行省略，悬停链接呈强调色加 4px 偏移虚线下划线。

底部固定为进入胶囊链接 `<a class="folio-cat-card__enter">`（`margin-block-start: auto`、高 `var(--tile-row)`、全圆角、带 `--folio-pill-shadow`），左侧文字右侧 `iconHref("arrow-right")` 图标。

chips 模式的三行折叠完全在客户端脚本中渐进增强：

- **无 JS 回退**：SSR 中所有 `li[data-folio-sub]` 都不带 `hidden`，只有末尾的 `li.folio-cat-card__chip--more[data-folio-more][hidden]` 默认隐藏，因此无 JS 时直接展示全部子分类药丸。卡片组件没有专门的打印折叠监听脚本；其 `@media print` 只负责去除阴影。
- **三行夹取算法**：`layoutChips` 先恢复全部子项可见并隐藏 more 项，用四舍五入后的 `offsetTop` 集合统计行数；超过 `MAX_ROWS = 3` 行时显示虚线边框的 more 胶囊，逐步减少可见子项数量，直到「可见子项 + more 胶囊」整体不超过 3 行。more 文案由 `data-more-template` 生成（含 `{count}` 时替换，否则拼为 `${count} ${template}`，计数为被收起条目数），最后一行的元素加上 `.is-last`（`flex-grow: 0`），避免末行胶囊被拉伸填满。more 胶囊的链接固定指向卡片 `href`。
- **重排与生命周期**：`ResizeObserver` 观察每个 `<ul>`，只在宽度变化且大于 0 时重算；`document.fonts.ready` 完成后对仍挂载的列表再排一次。脚本在初始执行和 `astro:page-load` 时调用 `setupChips`，在 `astro:before-swap` 断开观察器并清理 `data-folio-chips-ready` 标记。

### 属性、文案模板与过渡名

保留的 props 为 `name`、`href`、`totalCount`、`subcats`、`posts`、`subcatsCountLabel`、`pagesCountLabel`、`countLabel`、`browseLabel` 与 `skipMorph`。新增或扩展项如下：

- `as?: "article" | "li"`：根元素标签，默认 `"article"`。
- `moreCountLabel?: string`：more 胶囊的 `{count}` 模板，默认取 `folio.categories.more`（中文 `更多 {count} 个`、英文 `{count} more`）。
- `enterLabel?: string`：底部进入胶囊文案，取值顺序 `enterLabel ?? browseLabel ?? folioT(Astro.locals, "folio.categories.enter")`；`categories-index.astro` 显式传入 `folio.categories.enter`。
- `countLabel?: string`：含 `{count}` 时同时用于替换头部 `totalCount` 和行模式的子分类计数（行模式若缺省则直接显示数字）。头部计数完整优先级为：有 `countLabel` 时用其替换结果（不含 `{count}` 时原样显示该模板），否则取 `pagesCountLabel ?? subcatsCountLabel ?? String(totalCount)`。行模式的子分类计数不受 `pagesCountLabel` 影响。
- `subcats` 元素类型 `CategoryCardSubcat`：`{ href, name, count, isExternal?, target?, rel?, redirect? }`；`posts` 元素类型 `CategoryCardPost`：`{ href, title, dateLabel?, isExternal?, target?, rel? }`。外部条目的 `target` 与 `rel` 原样写到 `<a>` 上，chips 模式下不额外绘制外链图标，rows 与 posts 模式下 `isExternal` 会绘制外链 SVG。

卡片内部用 `toTransitionName` 生成视图过渡名：`skipMorph` 中的键以及本卡片内已被 `claimMorph` 占用的键不会重复使用；`subcats` 与 `posts` 只有在 `!item.isExternal && item.target !== "_blank"` 时才设置 `transition:name` 与 `transition:animate="initial"`，外链和 `_blank` 链接一律省略。more 胶囊与底部 `.folio-cat-card__enter` 胶囊本身不挂 `transition:name`。

## CategorySubTree 与 PostRows

### CategorySubTree

`CategorySubTree.astro`（对应 BrushUp `10103b2a` 移植）接收 `branch: CategoryTreeBranch`：

- **层级外观**：`branch.level <= 2` 为 `is-l2`（灰色 summary 条、旋转 90° 的 `caret-right` 箭头、`2px` 实线左导轨，summary 底色为 `var(--sl-color-gray-6)`，计数徽章底色为 `var(--sl-color-bg)`）；`level === 3` 为 `is-l3`（强调色圆点、`1px` 虚线导轨）；`level >= 4` 为 `is-l4`（空心圆点、`1px` 虚线导轨）。
- **默认收起与递归传播**：`defaultOpen` 默认改为 `false`，`<details open={defaultOpen} data-folio-cat-branch>` 与递归子节点 `<Astro.self defaultOpen={defaultOpen}>` 原样向下传递同一值。因此默认渲染所有子分类 `<details>` 收起；只有调用方显式传 `defaultOpen={true}` 才默认全部展开。
- **分支直属文章与子分类的位置**：组件自身的 `branch.directPosts` 渲染在该分支 `.folio-cat-body` 顶部的 `.folio-table-grid` 中（若同时有子分支，上方带 `<h4 class="folio-cat-subhead">{otherLabel}</h4>`），然后才递归渲染子分支 `<Astro.self>`，所以分支直属文章位于其**子分类的 `<details>` 之外**。在 `categories-branch.astro` 页面层，当前分类的直属条目 `directRowItems` 又作为独立的 `<section class="folio-cat-leaf">` 放在所有子树 `<CategorySubTree>` 之外；叶子或无可见子分支页面则用 `PostRows` 展示整个子树的 `leafRowItems`。
- **1/2/3 列文章网格**：`bestCols` 在 `1..3` 中选择尾部空格最少的列数（平局优先 3 列），写入 `--cols` 与 `--last-span`。窄屏单列，`>=48rem` 最多 2 列，`>=64rem` 使用完整 `--cols` 列宽并处理末项跨列；每个链接带标题、可选 `.folio-table-badge`、外链图标与日期 `<time>`，无日期时外部条目回退 `externalLabel || undatedLabel`，内部条目回退 `undatedLabel`。
- **重定向与外链直达行**：当 `branch.redirectHref` 或 `branch.isExternal` 非空时，不渲染 `<details>`，而渲染 `<div class="folio-cat-redirect-wrap">` 包住的 `<a class="folio-cat-redirect">`，`href` 取 `redirectHref ?? branch.href`，透传 `target` 与 `rel`，右侧依次显示计数、可选徽章（`redirectLabel || branch.badge`）与箭头（外链用 `iconHref("external-link")`，内部重定向用 `iconHref("arrow-right")`）。

新增字段与 props：

- `CategoryTreeBranch` 新增可选字段 `redirectHref`、`redirectLabel`、`isExternal`、`target?: "_blank" | "_self"`、`rel`、`badge`；原有字段为 `name`、`href`、`level`、`totalCount`、`children`、`directPosts`。
- `directPosts` 元素（`CategoryTreePostItem`）为 `{ href, title, date?, isExternal?, target?, rel?, badge? }`。
- props 新增 `externalLabel`（默认 `""`，无日期外链的回退说明，路由传 `folio.links.external`）与 `skipMorph?: string[]`；既有 props 包括 `branch`、`otherLabel`、`countUnitTemplate`（默认 `"{count}"`，路由传 `labels["folio.categories.countUnit"]`）、`undatedLabel` 与 `defaultOpen`。

视觉与动效契约：L2 summary、`.folio-cat-redirect` 与 `.folio-table-grid` 使用 `box-shadow: var(--folio-card-shadow, none)` 微阴影，打印时三者均为 `box-shadow: none !important`。summary 标题、直达链接与文章格链接悬停时不额外填充 gray-6 背景（L2 summary 自身的静态灰底保持不变），标题文字变强调色并加偏移 `4px` 的虚线下划线。分支标题、直达行与文章格的 `transition:name` 同样只在非 `isExternal`、非 `_blank` 且 `toTransitionName` 不在 `skipMorph` 中时输出，并附 `transition:animate="initial"`。

### PostRows

`PostRows.astro` 提供日期分组紧凑列表（外层 `.folio-day-list`、分组 `.folio-day`、日期列 `.folio-day-date`、列表 `.folio-day-posts`）：

- `PostRowItem` 在原有 `id`、`href`、`title`、`description?`、`pubDatetime?`、`categoryName?` 基础上支持可选 `isExternal`、`target?: "_blank" | "_self"`、`rel`、`badge` 与 `undatedLabel`。条目缺少有效 `pubDatetime` 时按 `__undated__:${post.undatedLabel ?? undatedLabel}` 分组，因此不同回退文案的无日期条目会形成不同的内部日期组。
- props：`showCategory`（标题上方显示分类名）、`latest`（默认 `false`，为 `true` 时给第一项加 `latestLabel` 的 `ink` 小徽章）、`showYear`（默认 `true`）、`latestLabel`、`undatedLabel`、`morph`（默认 `false`）、`skipMorph` 与 `lang`（决定月日格式与排序文案语言）。
- 外部条目（`isExternal`）在标题后渲染 `iconHref("external-link")` 图标（`.folio-day-ext-icon`），`badge` 渲染为 `note` 小徽章；`<a class="folio-day-link">` 原样透传 `target` 与 `rel`。
- 过渡名只在 `morph: true` 且条目非 `isExternal`、非 `_blank` 时生成，并同时排除 `collectDuplicateTransitionNames` 检出的重复键和 `skipMorph`。
- 视觉上 `.folio-day-list` 使用 `box-shadow: var(--folio-card-shadow, none)`，打印为 `none !important`；`.folio-day-link` 悬停或聚焦时不添加 gray-6 底色，只把链接和 `.folio-day-title` 变为强调色，并给标题加偏移 `4px` 的虚线下划线。`>=48rem` 为左侧 `5.5rem` sticky 日期列加右侧双列网格，`<48rem` 为顶部 sticky 日期条加单列。

## links 集成

### 放置选择与配置校验

`links` 由 `resolveLinkEntries` 在插件配置阶段对照 `categories.tree` 校验并解析为 `ResolvedFolioLinkEntry[]`（通过 `virtual:starlight-theme-folio/config` 提供给路由）。`placement` 的 `sidebar`、`category`、`feed` 三项缺省均为 `true`，可单独关闭。`draft: true` 直接忽略；`id`/`title` 非空且 `id` 不重复；`href` 必须是 `http(s)://` URL 或以 `/` 开头的站内路径；`category` 必须是 `categories.tree` 中存在的完整路径；`aliases` 必须是以 `/` 开头且非站点根目录的不重复路径；`pubDatetime` 若提供必须可解析为合法日期，否则在构建期抛出带条目 id 的错误。`http(s)` 外链强制 `isExternal: true`、`target: "_blank"`、`rel: "noopener noreferrer"`；站内快捷链接默认 `_self`（显式 `_blank` 时同样写 `rel: "noopener noreferrer"`）。`lib/links.ts` 的选择器按解析后的配置读取：

- `getSidebarLinks(links, categoryPath)`：`placement.sidebar` 且规范化后的 `category` 精确相等。
- `getCategoryLinks(links, categoryPath)`：`placement.category` 且 `category` 精确相等。
- `getSubtreeCategoryLinks(links, categoryPath)`：`placement.category` 且 `category` 等于该路径或位于其子路径（`categoryPath/...`）下。
- `getFeedLinks(links)`：所有 `placement.feed` 为真的条目。
- `getLinkAliasRedirects(links)`：把每个合法 `alias` 映射到 `entry.href`，供插件合并进 Astro `redirects`。

### 分类页与信息流合并

`categories-index.astro` 自动把 `placement.category` 链接并入分类卡片：卡片 `totalCount` 为子树内文档数加 `getSubtreeCategoryLinks` 条数；每个子分类芯片/行的计数同样包含其子树链接，计数为 0 的子分类不进入 `subcats`。无子分类卡片的 `posts` 候选由子树文档和子树链接按时间降序合并（链接缺省日期的时间戳视为 0），链接 `dateLabel` 优先取 `YYYY-MM-DD`，无日期的外链回退为 `labels["folio.links.external"]`（中文 `外部链接`）。卡片计数标签传入 `folio.categories.countUnit`（中文 `"{count} 篇"`、英文 `"{count}"`），按钮与 more 标签分别传入 `browseAll`、`more` 与 `enter` 词条。

`categories-branch.astro` 的合并规则区分直属与子树：

- 子分支节点的 `directItems` 与当前分类直属区 `directRowItems` 使用 `getCategoryLinks`（仅该分类精确挂载的链接）与直属文档合并，按时间降序排列；子树总数 `leafRowItems` 和无子分支时的叶子列表使用 `getSubtreeCategoryLinks` 与 `isAncestorOrSelf` 收集后代链接。无日期的外链通过 `toLinkRow` 设置 `undatedLabel: labels["folio.links.external"]`（在 `CategorySubTree` 中由 `externalLabel` 兜底），并带上 `isExternal`、`target`、`rel`、`badge`。
- 分支头部总数使用 `leafRowItems.length`（该分类子树去重后的文档与链接总数），格式化词条为 `folio.categories.pagesCount`。普通分支节点的 `CategorySubTree` `totalCount` 由 `directItems.length` 加各子分支 `totalCount` 递归累加。
- `redirectTo` 子分支若目标链有效且目标子树非空，`buildBranch` 返回的 `redirectHref` 与 `href` 都指向 `` `${basePath}/${targetPath}` ``，`redirectLabel` 取 `labels["folio.links.redirectBadge"]`（中文 `跳转`、英文 `Jump`），并携带目标子树 `totalCount` 以及空的 `children`/`directPosts`，由 `CategorySubTree` 渲染成 `.folio-cat-redirect` 直达行而不是折叠块。
- **展开/收起工具栏**：仅当 `branch && branch.children.length > 0` 且 `hasCollapsibleChildren`（精确逻辑为 `branch.children.some(c => !c.redirectHref)`，即至少一个一级子分支不是重定向直达行、会渲染 `<details>`）时显示。按钮操作根节点下全部 `[data-folio-cat-branch]` `<details>`（含嵌套折叠块），通过捕获阶段的 `toggle` 事件同步 `expand.disabled = allOpen` 与 `collapse.disabled = allClosed`。分支调用显式传 `defaultOpen={false}` 并下发 `skipMorph`。当子分支全部为 `redirectTo` 直达行时，这些直达行照常渲染，工具栏保持隐藏。

`placement.feed` 链接进入归档与标签体系（仍使用 `folioConfig.links` 中已解析的条目）：

- `/archives`（`routes/archives.astro`）：`getFeedLinks` 与 `filterDocsForFeed` 过滤后的文档合并为 `mergedRows`，按 `pubDatetime` 时间戳降序排序（无日期链接时间戳为 0，同时间按 `row.id` 字典序稳定排列），`totalCount` 包含链接并参与标题下 lead 文案与 `seo.aggregateDescriptions` 描述。有日期的按 UTC 年份倒序分节；所有无日期条目进入末尾 `folio.postRows.undated` 无日期区块。在该区块内，`PostRows` 又按条目 `undatedLabel` 分子组，因此无日期外链显示 `folio.links.external` 作为组标题（无日期内部链接沿用 `folio.postRows.undated`）。列表通过 `PostRows` 展示外链箭头图标、`target`/`rel` 与 `badge`，并省略外链/`_blank` 的 `transition:name`。
- `/tags` 与标签详情：`tags-index.astro`、`tags-detail.astro`、`tags-detail-localized.astro` 把 `getFeedLinks` 映射为带 `id: "link:<id>"`、`tags` 与 `pubDatetime` 的 `ArchiveTagDoc` 桩数据，一起传给 `collectTagBuckets`。因此链接的 `tags` 会创建或增大标签桶，标签桶内排序与静态路径 `getStaticPaths` 同样包含这些链接；标签桶按条目数降序、再按本地化标签名字典序排列。`TagDetailView` 接收 `links` 或 `linkIds`（从 `getFeedLinks` 中按 id 取回完整链接条目）后，把链接行与文档行按 `getDocPubTime` 降序合并渲染到 `PostRows`，详情总数和计数标签为 `posts.length + effectiveLinks.length`，外链样式与无日期回退规则同 `/archives`。

## categories.groups 多板块总览

当 `categories.groups` 非空且解析后至少剩一个非空分组时，`/categories` 不渲染单一瀑布流，而逐组渲染 `<section class="folio-cat-group" id="group-<slug>" aria-labelledby="...">`：

- 每组头部为 `<header class="folio-cat-group__head">`，含 `<h2 class="folio-cat-group__title">`（标题取 `pickLocalizedText(group.title, group.translations, localeCtx)`）和右侧 `<span class="folio-cat-group__count">`。分组内卡片渲染在 `<ul class="folio-cat-group-grid">`（`repeat(auto-fill, minmax(min(100%, 17rem), 1fr))` 自适应网格）中，每张卡片调用 `<CategoryCard as="li">` 并传入 `countLabel`、`browseLabel`、`moreCountLabel`、`enterLabel` 与全局去重后的 `skipMorph`。
- `group.categories` 中的路径逐段规范化后，只保留在 `categories.tree` 中存在的完整路径；若某路径的祖先已经在**同一分组**更早的位置被收录（`acceptedPaths.some(ancestor => isAncestorOrSelf(ancestor, norm))`），则跳过该重叠后代路径。随后把 `acceptedPaths` 与经 `resolveCategoryRedirectTarget` 解析出的 `effectivePaths` 合并去重得到 `subtreePaths`。
- 卡片按 `acceptedPaths` 顺序构建：若该路径是 `redirectTo` 节点，卡片数据取最终目标分类的子树内容与计数、`href` 指向最终目标地址，但卡片标题沿用被列出节点自身的本地化名称；`totalCount === 0` 或 `href` 重复（多个别名节点指向同一最终目标）的卡片被剔除。
- `upcoming`：原样保留 `group.upcoming` 中尚未出现在卡片标题集合（按 `card.name` 精确匹配）的名字，在卡片网格下方渲染 `<p class="folio-cat-group-upcoming">`，格式为 `folio.categories.upcoming` 词条加冒号（中文全角 `：`，英文 `: `）和按语言分隔符连接的名单。没有卡片的占位分组头部计数位置直接显示 `folio.categories.upcoming`；有正数 `postCount` 时显示替换后的 `pagesCount`。
- **不重复计数**：分组头部计数 `postCount = countUniqueInSubtrees(subtreePaths)` 对每篇文档只用 `paths.some(...)` 判断一次是否落在任一所列子树中，`categoryLinks`（仅 `placement.category` 链接）也按链接条目判断一次是否在任一所列子树下，祖先与子路径同时列入同一分组不会把同一篇文章或链接算两次。
- **自动补尾组 `ungrouped`**：遍历 `topCats`，若某个一级分类路径不被 `allListed` 中任一已列出路径作为祖先或自身覆盖（代码为 `allListed.some(gp => isAncestorOrSelf(gp, top.path))`），且解析 `redirectTo` 后能生成非空卡片，则收入未分组候选；候选非空时追加 `{ id: "ungrouped", title: labels["folio.categories.ungrouped"], upcoming: [] }` 组。最后统一过滤掉 `tiles` 和 `upcoming` 同时为空的组。
- 当 `groups` 为空数组或所有分组都被过滤掉（`groupModels.length === 0`）时，页面回退到既有 `.folio-cats-grid` 多列布局（1/2/3 列断点为 `40rem` 与 `64rem`）：互斥顶级卡片（`redirectTo` 顶级解析到目标数据并沿用顶级名称，剔除 `totalCount` 为 0 与重复 `href` 的卡片）以默认 `as="article"` 渲染，`skipMorph` 沿用全页重复过渡名检测。两种模式都会用 `collectDuplicateTransitionNames` 汇总卡片 `href`、内部子分类链接或前 3 篇内部文章链接来生成 `duplicateCardMorphs`。

## Sidebar 与侧边栏重定向

`buildCategorySidebar` 定义在 `lib/categories.ts`，通过子入口 `starlight-theme-folio/categories` 导出，签名为：

```ts
buildCategorySidebar(
  options: BuildSidebarOptions,
  links: readonly ResolvedFolioLinkEntry[] = [],
  extras: BuildCategorySidebarExtras = {}
): StarlightSidebar
```

- `options` 含 `tree`、可选 `docsDir`（默认 `src/content/docs` 的绝对路径）、`contentPrefix` 与 `skipTopLevel`。文档扫描跳过 `_` 前缀文件/目录、`skipTopLevel` 顶级目录、`draft: true` 与 `unlisted: true`；每个分类直属文档按 `pubDatetime` 降序（缺失为 0）、再按 front matter `order` 升序、最后按 slug 字典序排列。
- `extras.basePath` 默认 `"/categories"`（去掉首尾斜杠后拼分类链接）；`extras.redirectBadgeLabel` 为 `redirectTo` 侧边栏项提供可选的本地化 `note` 徽章文字。
- `links` 参数要求 `ResolvedFolioLinkEntry[]`（可在 `astro.config` 中先用根入口的 `resolveLinkEntries(links, tree)` 得到），用于追加 `placement.sidebar` 链接：

典型装配方式（侧边栏链接是**手动配置 Starlight `sidebar` 时的必要接入点**；Folio 注入的分类页与 `/archives`、`/tags` 路由会自动处理 `category` 和 `feed` 放置，但 `Sidebar.astro` 读取的是 `Astro.locals.starlightRoute.sidebar`，插件不会擅自改写用户手写的 Starlight `sidebar` 配置）：

```ts
import { buildCategorySidebar } from "starlight-theme-folio/categories";
import { resolveLinkEntries } from "starlight-theme-folio";

const links = resolveLinkEntries(siteLinks, categoryTree);

// Inside Starlight config:
// sidebar: buildCategorySidebar(
//   { tree: categoryTree },
//   links,
//   { basePath: "/categories", redirectBadgeLabel: "Jump" }
// )
```

输出契约细节：

- 普通分类节点输出 `{ label, translations, collapsed, items }` 分组，`items` 顺序固定为 `[...childGroups, ...directDocs, ...sidebarLinks]`。`placement.sidebar` 且 `l.category === fullPath` 精确匹配的链接追加在该组直属文档之后；若整组三项都为空则省略该组。`depth === 0` 分组的 `collapsed` 为 `childGroups.length === 0`，更深层分组恒为 `true`。
- `redirectTo` 节点不生成嵌套分组，而是直接输出 `{ label, link, translations?, badge? }` 链接项：`link` 为 `basePath` 下解析后的最终目标路径（通过 `resolveCategoryRedirectTarget`），断链或循环时跳过；提供 `extras.redirectBadgeLabel` 时附带 `{ text: extras.redirectBadgeLabel, variant: "note" }` 徽章。由于直接 `continue`，挂在重定向节点自身路径上的 `sidebarLinks` 不会挂在该直达项下，应把链接挂到实际目标分类路径上。
- 链接侧边栏项的 `attrs`：始终含 `"data-folio-link-id": entry.id`；外部链接含 `"data-folio-external": "true"`，非外部（站内镜像/快捷）链接含 `"data-folio-mirror": "1"`；当 `entry.target === "_blank"` 时写入 `target: "_blank"` 与 `rel: "noopener noreferrer"`。`entry.translations` 映射为 Starlight `translations`，`entry.badge` 映射为 `badge: { text, variant: "note" }`。

`data-folio-mirror="1"` 是镜像去重契约的一部分：在 `lib/sidebar-data.ts` 中，`fixMirrorCurrent` 识别该标记，把指向同一 URL 的 `isCurrent` 从镜像/外部重复链接项移回非镜像的规范文档链接项（仅当树中确实存在规范链接时）。启用 `perf.sidebarLazy` 时，`Sidebar.astro` 在生成剪枝 SSR 树前调用 `fixMirrorCurrent(sidebar)`，同时序列化器把该属性写成紧凑字段 `m: 1`，`lib/sidebar-client.ts` 在客户端补高亮时跳过 `m === 1` 的链接。`/sidebar-data.json` 外置与 `robots.txt` 的 `Disallow` 规则见 [插件子系统](plugin.md)。

`lib/categories.ts` 还提供三个与 `redirectTo` 配套的辅助函数（均可从 `starlight-theme-folio/categories` 导入）：

- `resolveCategoryRedirectTarget(tree, fullPath): string | undefined`：输入完整路径（逐段规范化）返回最终非重定向分类的索引键；非重定向节点返回自身规范化路径；路径未知、目标不在树中或重定向链成环时返回 `undefined`。
- `collectCategoryRedirects(tree, basePath = "/categories"): CategoryRedirectPair[]`：为每个带非空 `redirectTo` 的节点产出 `{ fromPath, toPath }`，`fromPath` 与 `toPath` 都是带上清理后 `basePath` 的根相对 URL；链式重定向直接收敛到最终目标，断链、环和自指向跳过。
- `getCategoryNodeHref(tree, fullPath, basePath = "/categories"): string | undefined`：解析目标后返回 `${basePath}/${target}` 形式的页面地址（`basePath` 为空时退化为 `/${target}`）；解析失败返回 `undefined`。注意它只拼分类 `basePath`，不做页面路由里的 `localizePath` locale 前缀处理。

## 约束

- 主题不内置任何具体分类名或站点业务分类；分类树与链接列表由站点通过 `categories` 和 `links` 选项传入。
- 分类页、`PageTitle` 的 Pagefind 分类过滤与 `buildCategorySidebar` 必须消费同一棵 `categories.tree`，禁止维护两份结构。
- `links` 的 `category` 必须精确等于 `buildCategoryIndex` 的完整键（树中各段经 `slugifySegment` 后拼接）；`normalizeCategoryPath` 只清理首尾斜杠与重复斜杠，不会把中文显示名或未 slug 化的段名转换成键。
- 手动维护 Starlight `sidebar` 的站点如需 `placement.sidebar` 链接与 `redirectTo` 侧边栏直达项，必须自行调用 `buildCategorySidebar` 并传入已解析链接。
- 外链组件契约不替代站点 CSP 或目标站安全策略；外部链接默认的 `noopener noreferrer` 由 `resolveLinkEntries` 与侧边栏转换保证，自定义传入 `CategoryCard`/`PostRows` 的条目需自行提供正确的 `rel`。

## 验收

- 分别准备 5 个以上、1–4 个和 0 个子分类的卡片：确认三行折叠与 more 计数准确、1–4 行计数本地化、0 子分类最多 3 条且分隔线居中；禁用 JS 时 chips 全部可见。
- 不传入 `defaultOpen` 时所有分类 `<details>` 收起，传 `defaultOpen={true}` 时递归全部展开；重定向子节点显示为带跳转徽章的直达链接行而非 `<details>`，分类页 `getStaticPaths` 不产出重定向节点路由但 URL 能重定向到最终目标。
- `placement.category` 链接同时反映在分类卡片计数/文章列表与分支直属或子树列表；`placement.feed` 链接出现在 `/archives` 年份或无日期分组与 `/tags` 对应标签详情中，外链有箭头图标且无 `transition:name`。
- 配置 `categories.groups` 时检查组标题本地化、`upcoming` 占位行、重叠路径去重后的计数、跨组卡片去重，以及未覆盖一级分类进入 `ungrouped` 补尾组；清空 `groups` 后恢复多列卡片布局。
- 使用 `buildCategorySidebar(options, links, extras)` 生成的侧边栏包含 `data-folio-link-id`、`data-folio-mirror`/`data-folio-external` 属性，开启懒加载后当前页高亮落在规范文档链接上。
- 分类页 HTML 中无 `data-pagefind-body`，且根容器带 `data-pagefind-ignore`。
