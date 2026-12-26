# 主题插件

> 状态：已定。本文定义 `starlight-theme-folio` 插件入口与子入口的装配契约。

[English](plugin.en.md) | 中文

## 职责

- 导出默认 `folio(options)` Starlight 插件工厂函数，在 `i18n:setup` 与 `config:setup` 阶段装配主题。
- 通过虚拟模块 `virtual:starlight-theme-folio/config` 向组件和注入路由暴露标准化配置。
- 按选项注入样式、Starlight 组件覆写、独立路由、Markdown 插件、Expressive Code 样式与构建增强。

## 对外契约

| 入口 | 导出内容 | 说明 |
| --- | --- | --- |
| `starlight-theme-folio` | 默认导出 `folio` 插件工厂、命名导出 `starlightThemeFolio`、`folioSchema` 及选项与工具导出（见下文） | 主包入口，默认启用皮肤、Chrome、ThemeSelect 与阅读设置 |
| `starlight-theme-folio/schema` | `folioSchema` | 供 `docsSchema({ extend: folioSchema })` 扩展 front matter 字段 |
| `starlight-theme-folio/kit` | 全部 37 个 MDX 组件 | 组件库统一导出（新增 `AudioPlayer`、`LayerCard`、`CopyPrompt`、`FuseButton`、`ButtonGroup`、`FileTreeFolder`、`FileTreeFile`） |
| `starlight-theme-folio/answers` | 折叠答案与文末汇总辅助函数 | 与 `./answers.css` 配套使用 |
| `starlight-theme-folio/print` | 打印路由与冲突检测工具 | 与 `./print.css` 配套使用 |
| `starlight-theme-folio/categories` | 分类树解析、侧栏生成与卡片组件 | 多级分类工具（含 `buildCategorySidebar`、`collectCategoryRedirects` 等） |
| `starlight-theme-folio/build` | `patchStarlightProseCss`、data-store、SVG、OG、`llms` 与 MCP 语料生成钩子 | 构建增强、GEO 语料与超大文档优化 |
| `starlight-theme-folio/locale` | 统一语言解析、路径本地化与 404 语言同步 | 独立注入路由与自定义 404 复用 |
| `starlight-theme-folio/i18n` | `folioTranslations`、`getFolioLabels`、`folioT` | 中英文 UI 词条与辅助函数 |
| `starlight-theme-folio/components/*` | 组件覆写源文件 | 允许消费方二次包装（如演示站包装 `Footer`） |
| `starlight-theme-folio/styles/*` | 主题样式源文件 | 按需引用或覆盖 |

### 根入口导出分组

除默认 `folio` / `starlightThemeFolio` 插件工厂外，`index.ts` 还导出以下与本轮同步相关的运行时函数与类型（选项类型另含既有 `FolioUserOptions`、`FolioPerfOptions`、`FolioSeoOptions`、`FolioLlmsOptions`、`FolioMcpOptions` 等）：

| 分组 | 导出符号 |
| --- | --- |
| 配置与字体 | `folioSchema`、`resolveFolioOptions`、`createFolioMarkdownPlugins`、`buildFontRuntimeManifest`、`LATIN_UNICODE_RANGE`、`getFolioLabels`、`folioT` |
| 链接工具 | `resolveLinkEntries`、`getSidebarLinks`、`getCategoryLinks`、`getSubtreeCategoryLinks`、`getFeedLinks`、`getLinkAliasRedirects`、`isExternalHref`、`resolveLinkTarget` |
| Toast 通知 | `addToast`、`emitToast`、`initGlobalToast`、`getToastEventName`；类型 `ToastColor`、`ToastOptions` |
| 平滑折叠 | `animateDetailsOpen`、`animateDetailsClose`、`initSmoothDetails` |
| 客观题答案键 | `extractObjectiveKeyFromDetails`、`normalizeObjectiveKey`；类型 `ObjectiveKeyResult` |
| 统计与广告 | `scheduleFolioAdSense`（与 `scheduleFolioAnalytics`、`trackFolioPageview` 等 Umami 辅助函数并列） |
| 兼容 CSS 与旧浏览器层叠构建 | `createFolioCompatCssPlugin`、`applyFolioCompatCss`、`applyColorMixFallback`、`flattenLayeredCss`、`emitFolioLegacyLayersCss` |
| 新增选项类型 | `FolioAdsenseOptions`、`FolioCategoryGroup`、`FolioCompatOptions`、`FolioLinkEntry`、`FolioLinkPlacement`、`ResolvedFolioLinkEntry`（均从 `./options.js` 导出） |

### 样式装配（`customCss`）

`config:setup` 将下表 `folioCss` 数组按原顺序放在宿主 `config.customCss` 之前（`options.answers`、`options.perf.sidebarLazy` 与 `options.compat.browserNotice` 为条件项）：

```ts
const folioCss = [
  "starlight-theme-folio/styles/palette.css",
  "starlight-theme-folio/styles/code-themes.css",
  "starlight-theme-folio/styles/fonts.css",
  "starlight-theme-folio/styles/base.css",
  "starlight-theme-folio/styles/layout.css",
  "starlight-theme-folio/styles/chrome.css",
  "starlight-theme-folio/styles/doc-prose.css",
  "starlight-theme-folio/styles/kit-base.css",
  "starlight-theme-folio/styles/kit.css",
  "starlight-theme-folio/styles/kit-new.css",
  "starlight-theme-folio/styles/kit-buttons.css",
  "starlight-theme-folio/styles/file-tree.css",
  "starlight-theme-folio/styles/kit-enhance.css",
  ...(options.answers ? ["starlight-theme-folio/styles/answers.css"] : []),
  "starlight-theme-folio/styles/tables.css",
  "starlight-theme-folio/styles/toast.css",
  ...(options.perf.sidebarLazy ? ["starlight-theme-folio/styles/sidebar-lazy.css"] : []),
  ...(options.compat.browserNotice
    ? ["starlight-theme-folio/styles/browser-notice.css"]
    : []),
];
```

组件槽位覆写沿用既有名单（`Head`、`Header`、`PageFrame`、`Sidebar`、`MarkdownContent`、`Footer`、`Search` 等），仍只填充宿主未手动指定的槽位；`config.pagefind !== false` 时把 `DEFAULT_PAGEFIND_EXCLUDES`（`[data-pagefind-ignore]`、`.folio-related`、`.katex-mathml`、`math annotation` 等 12 项）与宿主 `excludeSelectors` 去重合并，保持 Starlight 默认 Pagefind 开启。

### 注入路由与 Astro 集成钩子

`createFolioAstroIntegration` 在 `astro:config:setup` 中按条件调用 `injectRoute`：

| 路由模式 | 入口文件 | 注入条件 |
| --- | --- | --- |
| `/search`（含非根 locale 前缀） | `routes/search.astro` | `search: "page"`（默认） |
| `/print/[...slug]` | `routes/print.astro` | `print: true` |
| `/categories` 与 `/categories/[...cata]`（含非根 locale 前缀） | `routes/categories-index.astro`、`routes/categories-branch.astro` | `categories` 已配置（前缀取 `categories.basePath`） |
| `/archives`（含非根 locale 前缀） | `routes/archives.astro` | `archives` 已开启 |
| `/tags`、`/tags/[tag]`（含本地化参数路由） | `routes/tags-index.astro`、`routes/tags-detail.astro`、`routes/tags-detail-localized.astro` | `tags` 已开启 |
| `/mindmap`（含非根 locale 前缀） | `routes/mindmap.astro` | `mindmap` 已开启 |
| `/robots.txt`、`/rss.xml` | `routes/robots.txt.ts`、`routes/rss.xml.ts` | `seo.robots` / `seo.rss` 开启，且宿主未在 `public/` 或 `src/pages/` 定义同名文件；开启 `perf.sidebarLazy` 时 `robots.txt` 自动追加 `Disallow: <base>/sidebar-data.json` |
| `/mcp` | `routes/mcp.ts` | `geo.mcp.serve: true` 且 `config.output === "server"` 或存在 `config.adapter`（同时自动开启 `geo.rawMarkdown`）；否则 `logger.warn` 并跳过注入 |
| `/raw/[...id].md` | `routes/raw-md.ts` | `geo.rawMarkdown` 为 `true`（含 `mcp.serve` 自动开启的情况） |
| `/sidebar-data.json` | `routes/sidebar-data.json.ts` | `perf.sidebarLazy: true` 且宿主未定义 `sidebar-data.json` 页面或 `public/sidebar-data.json` |

除上述固定条件路由外，`astro:config:setup` 还负责：

- **Markdown 插件**：宿主使用 `@astrojs/markdown-remark` 的 `unified()` 处理器时，经 `createFolioMarkdownPlugins` 挂载 remark / rehype 插件（`markdown.prompt: true` 时包含 `remarkPrompt`）；否则在相关选项开启时输出提示日志。
- **重定向合并**：将链接 `aliases` 生成的 `linkRedirects`（来自 `getLinkAliasRedirects`）与分类 `redirectTo` 生成的 `categoryRedirects`（来自 `collectCategoryRedirects`，并为每个非根 locale 生成 `/<locale><from>` → `/<locale><to>` 前缀映射）合并后调用 `updateConfig({ redirects })`，展开顺序为 `...linkRedirects`、`...categoryRedirects`、`...config.redirects`，因此宿主 `config.redirects` 中的同名键始终优先保留。
- **预取策略**：当 `perf.prefetchStrategy` 非空时，调用 `updateConfig` 设置 `prefetch.defaultStrategy`（保留 `config.prefetch` 对象中的其他字段）；未设置时不改动宿主 `prefetch` 配置。
- **Vite 插件与构建目标**：始终注册虚拟模块插件 `starlight-theme-folio-virtual-modules`（提供 `virtual:starlight-theme-folio/config` 与 `virtual:starlight-theme-folio/fonts.css`）与开发态导图资产中间件 `starlight-theme-folio-mindmap-assets`；当 `compat.colorMixFallback || compat.legacyBrowsers` 时加入 `createFolioCompatCssPlugin({ enabled: true, rootDir })`（`enforce: "pre"`）；当 `compat.legacyBrowsers` 时额外加入 `starlight-theme-folio:client-target`（仅在 `client` 环境 `configEnvironment` 中设置 `build.target` 为 `chrome90`、`edge90`、`firefox90`、`safari14`、`ios14`），并通过 `updateConfig` 设置 `vite.build.cssTarget` 为同一组目标；按需加入 `prosePatch` 与 `data-store` 外置插件。同时 `updateConfig` 注入 SVG 图标不内联的 `assetsInlineLimit` 函数，保留用户原有的数值或函数配置。
- **构建后钩子（`astro:build:done`）**：依次写出导图资产、执行 `categories.onUncategorized` 检查、在 `compat.legacyBrowsers` 时调用 `emitFolioLegacyLayersCss(finalDist, logger)` 生成 `dist/folio-legacy-layers.css`、按需运行 SVGO 与 OG 生成；随后调用 `generateLlmsFiles(..., mcpServedUrl)`（第 6 个参数仅在 `geo.mcp.serve` 已实际注入 SSR `/mcp` 路由时传入站点 `/mcp` 完整 URL）与 `generateMcpIndexFiles`。

### `Head.astro` 头部装配

- **`<title>` 控制**：支持 `seo.dedupTitle` 去重与 `seo.titleTemplate` 模板；若存在替换后的标题，经 `filteredHead` 过滤掉原 `<title>` 后统一输出单个 `<title>`，不影响 `og:title` 与页面 `<h1>`。
- **AdSense 账号标签**：当 `adsense` 启用时，在 `<head>` 附加 `<meta name="google-adsense-account" content={adsense.client}>`（脚本本体由 `Footer.astro` 中的 `scheduleFolioAdSense` 延迟注入）。
- **内联 `bootstrapScript`**：首屏内联执行 `applyPrefs(document)` 设置纸墨、字体与代码主题等属性，并在根节点标记 `data-folio-prefs-ready="1"`；同时注册 `astro:before-swap`（对 `event.newDocument` 调用 `applyPrefs`）与 `astro:after-swap`（对当前 `document` 重新调用 `applyPrefs`）监听器，防止 ClientRouter 切页丢失阅读偏好。
- **旧浏览器脚本**：`compat.legacyBrowsers: true` 时追加 `legacyLayerInlineLoaderScript(baseUrl)` 内联脚本，现代浏览器因原生存在 `CSSLayerBlockRule` 而立即返回、零额外请求。

### 装配顺序

1. `i18n:setup`：注入 `en` 与 `zh-CN` 两套内置词条，不覆盖用户自定义词条。
2. `config:setup`：解析并校验选项（含链接分类路径、字体 `.woff2` 后缀、`adsense.client` 非空校验等），合并 `customCss`（主题样式在前、用户 `customCss` 在后），只填充用户未手动覆写的 `components` 槽位，合并 Pagefind `excludeSelectors`，并挂载 Astro 集成。
3. Astro 集成：注册虚拟模块与上述条件路由、重定向和 Vite 插件，执行 `astro:build:done` 构建后处理链。

### 不接管的边界

- 站点 `locales` 声明与多语言内容镜像由使用方维护；链接 `aliases` 不会自动生成非根 locale 前缀重定向（需要时由宿主 `redirects` 自行配置）。
- Content collection schema 无法由插件直接修改，必须由站点在 `src/content.config.ts` 手动接入 `folioSchema`。
- `starlight-theme-folio/kit` 的 37 个组件面向 `.mdx` 或 Astro 页面直接使用，主题不自动改写用户正文为 JSX。

## 依赖

- `@astrojs/starlight >=0.43.0 <1`、`astro >=7.0.0 <8`。
- `astro.config` 需启用 `scopedStyleStrategy: "where"`，否则输出告警日志（主题样式零特异性假设依赖该设置）。
- `geo.mcp.serve` 运行时需要可选 peer `@modelcontextprotocol/server`（`^2.4.0`，Apache-2.0，声明于 `peerDependenciesMeta.optional`），`zod` 随 Astro 依赖链提供；未安装 MCP peer 时 `/mcp` 返回 503 JSON 与安装提示，不影响静态构建。

## 失败模式

- **非法字体扩展名**：`fonts` 中存在非 `.woff2` 路径时，在配置解析阶段立即抛错，不延迟到运行时。
- **非法链接或广告配置**：链接 `id` 重复、别名重复或非 `/` 开头、`category` 不在 `categories.tree` 中、`pubDatetime` 非法、`adsense.client` 为空字符串时，`resolveFolioOptions` 直接抛错并给出具体条目 ID。
- **路由冲突**：启用 `search: "page"`、`print: true`、`categories`、`geo.rawMarkdown` 或 SSR `/mcp` 时，构建期检测用户 `src/pages/` 是否已占用目标路由，冲突直接报错而非静默覆盖；`/robots.txt`、`/rss.xml` 与 `/sidebar-data.json` 遇到宿主同名文件时自动跳过注入。
- **纯静态站开启 `geo.mcp.serve`**：缺少 `output: "server"` 与适配器时仅 `logger.warn` 并跳过 `/mcp` 注入，构建继续。
- **未接 `folioSchema`**：`tocCompact`、`printable`、`cover`、`foldQuestionHeadings` 等字段会被 Zod 静默剥离，对应功能不触发。

## 验收

- 最小配置 `plugins: [folio()]` 下 `bunx astro build` 通过，用户自定义 `components.Footer` 与 `config.redirects` 不会被主题覆盖。
- 开启全部可选开关时，虚拟模块、子入口导出（37 个 Kit 组件与根入口全部命名导出）与注入路由全部通过类型检查与构建。
