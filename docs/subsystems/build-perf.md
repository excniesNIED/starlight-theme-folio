# 构建增强与超大文档优化

> 状态：已定。涵盖 `perf.*` 运行时与样式优化，以及 `build.*` 可选构建链增强（`starlight-theme-folio/build`）。

[English](build-perf.en.md) | 中文

## 职责

- **正文选择器补丁（`perf.prosePatch`）**：将 Starlight 正文中三条近 `O(n²)` 规则替换为等价标签选择器，同时保留 `:not(:where(.not-content *))` 隔离；默认 `"warn"`，显式 `"apply"` 才改写 CSS。
- **屏外渲染跳过（`perf.contentVisibility`）**：仅在 `@media screen` 下对块级公式、表格、引用、代码块、答案块与顶层段落列表启用 `content-visibility: auto`，`@media print` 强制关闭。
- **DOM 与资源减重**：默认 `perf.headingLinks: false` 省去千级标题锚点 SVG；`perf.katexOutput: "mathml"`（默认）输出浏览器原生 MathML 并配合内置 `Latin Modern Math` WOFF2 字体与轻量 `styles/mathml.css`，彻底免去 `katex.min.css` 及 KaTeX 字体包体积，同时在 Pagefind 默认排除 `.katex-mathml` 与 `math annotation` 防止公式源码污染搜索摘要（仍可通过 `"html"` 或 `"htmlAndMathml"` 切回传统 KaTeX HTML 输出）；`perf.imageAttrs: true` 自动注入 `decoding="async"` 与次图起 `loading="lazy"`；图标全量外置为 `?url`。
- **data-store 外置（`build.dataStore`）**：构建期按需绕过 Vite 对超大 `.astro/data-store` 分片的二次打包，降低 RSS 内存峰值。搭配自定义 Content Loader 时，建议仅在 `astro dev` / `astro check` 启用 `deferRender`，生产 `astro build` 保持全量预渲染以复用 `.astro/data-store`。
- **正文内联 SVG 优化（`build.optimizeSvg`）**：在 `astro:build:done` 阶段逐块调用 SVGO 优化正文内联 SVG，强制关闭 `cleanupIds` 与 `removeDesc`，跳过 `<script>` / `<style>` / KaTeX 与 `data-svg-keep`。
- **OG 分享图并行生成（`build.og`）**：在 `astro:build:done` 阶段以 `worker_threads` 渲染 900×473 渐进式 JPEG 分享图。

## 对外契约

```ts
folio({
  perf: {
    prosePatch: "warn",
    contentVisibility: true,
    headingLinks: false,
    katexOutput: "mathml",
    imageAttrs: true,
  },
  build: {
    dataStore: "auto",
    optimizeSvg: false,
    og: false,
  },
});
```

- 全部与站点内容解耦，不读私有数据、不写死文章数量或阈值，每项均可独立关闭。
- `build.og` 与 `build.optimizeSvg` 的底层依赖（`satori`、`sharp`、`@resvg/resvg-js`、`svgo`）均声明为 optional peer；未安装时输出清晰告警并跳过，绝不阻断主构建。

## 预取策略与侧栏懒加载

- **Astro 预取策略（`perf.prefetchStrategy`）**：可选值为 `'tap' | 'hover' | 'viewport'`，默认 `undefined`。未设置时 `index.ts` 完全不触碰宿主 `prefetch` 配置；显式设置后在 `astro:config:setup` 通过 `updateConfig` 写入 `prefetch.defaultStrategy`（保留 `config.prefetch` 对象中的其他字段）。该选项只控制链接预取时机，与 Folio 共享元素过渡 `transition:name` 完全正交，后者照常启用。
- **侧栏外置与懒水合（`perf.sidebarLazy`）**：默认 `false`。开启后主题自动把 `styles/sidebar-lazy.css` 加入 `customCss`，并注入预渲染静态 JSON 端点 `/sidebar-data.json`（`routes/sidebar-data.json.ts`，`prerender = true`）。
  - **构建期行为与产物**：端点在构建时解析 Starlight 内部导航模块的 `getSidebar`（通过懒加载 `import.meta.glob`，未开启 `sidebarLazy` 的页面不会求值该额外模块图），生成紧凑 JSON 字符串并以完整内容的 SHA-256 作为版本号（供 `?v=` 缓存击穿与 `ETag` 使用）。响应头包含 `ETag: "<sha256>"` 与 `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`；请求头 `If-None-Match` 命中时直接返回 304。若宿主已在 `src/pages/`（含 `.ts` / `.js` / `.mjs`）或 `public/` 定义 `sidebar-data.json`，主题自动跳过路由注入，避免冲突。
  - **SSR 剪枝与零 JS 兜底**：`Sidebar.astro` 通过 `pruneSidebarForSSR` 仅完整渲染包含当前页的分支与默认展开的分组；其余折叠分组剪成 `lazy: true` 占位节点，附带 `sbPath` 与 `fallbackHref` / `categoryHref` 回退链接。无 JS 或拉取失败时用户仍能点击链接进入分类页。
  - **客户端水合与可靠性**：客户端在 `<details>` 展开时拉取 JSON（6 秒 `AbortController` 超时），支持空闲时段预取与指针悬停 / 键盘聚焦预热，并对同一版本键做 inflight Promise 去重。渲染前执行分组标签校验，若索引位移导致标签不一致会尝试兄弟分组标签回退匹配；仍不匹配时安全保留 SSR 回退链接而不渲染错树。与 `<SidebarPersister>` 的滚动与展开状态持久化兼容，恢复已展开分组时自动触发其水合。`fixMirrorCurrent` 与链接判断确保内部镜像链接（`data-folio-mirror`）不会抢占当前页的 `aria-current="page"`，只有外链标记 `data-folio-external` 并显示外链图标。
  - **抓取与多语言边界**：`/robots.txt`（由主题注入时）在 `sidebarLazy` 开启时自动追加 `Disallow: <base>/sidebar-data.json`，防止搜索引擎抓取数据端点。当前 `/sidebar-data.json` 只导出根 / 默认语言的一份完整侧栏数据；非根语言页面在客户端匹配分组标签不一致时会安全回退为 SSR 链接（功能可用，仅该分组不享受 JSON 懒填充）。开启后页面初始 HTML 减小，额外成本是构建时多产出一份 JSON 静态文件与一次按需拉取。

## 旧浏览器兼容 CSS 与层叠扁平化

兼容能力由 `compat.*` 控制（`colorMixFallback` 默认 `true`，`legacyBrowsers`、`browserNotice` 默认 `false`，`mathmlFallback` 默认取 `legacyBrowsers` 的值）：

- **`compat.colorMixFallback`（构建期 Vite/PostCSS 变换）**：当 `colorMixFallback || legacyBrowsers` 为真时，`index.ts` 挂载 `createFolioCompatCssPlugin({ enabled: true, rootDir })`（`enforce: "pre"`，来自 `build/compat-vite.ts`）。插件预扫描 Folio 的 `styles/`、`components/` 与 Starlight 样式目录中的自定义属性，由 `applyColorMixFallback`（`build/color-mix-fallback.ts`）执行：
  - 为 `color-mix()` 声明计算静态 `rgba` 回退值，并在 `color-mix()` 声明前插入回退声明；对依赖 `var()` 的颜色额外生成 `-r`、`-g`、`-b` 与 `-a` 通道伴随变量及包装 `var()` 的回退，防止 `var()` 计算值失效导致整条声明被浏览器丢弃；再追加 `@supports (color: color-mix(in srgb, red, red))` 规则块恢复原 `color-mix()` 优先级。
  - 为 `dvh` / `svh` / `lvh` / `dvw` 等动态视口单位在其声明前插入 `vh` / `vw` 回退，若紧邻前方已存在等价回退则不重复插入。
  - 现代浏览器通过 `@supports` 走原规则，视觉渲染保持一致。构建成本仅为对 CSS 模块的一次 PostCSS 解析与源码扫描，无运行时 JS 开销。此外，Mermaid 主题配色改用纯 JS sRGB `mixColors` 计算而非 `color-mix` 探针；Expressive Code 的标签页与标题边框使用 `rgba(var(--sl-color-fg-r), var(--sl-color-fg-g), var(--sl-color-fg-b), …)` 通道写法。
- **`compat.legacyBrowsers`（CSS 目标降级与层叠扁平化产物）**：
  - **构建目标**：新增 Vite 插件 `starlight-theme-folio:client-target` 仅在 `client` 环境 `configEnvironment` 中设置 `build.target` 为 `["chrome86", "edge86", "firefox90", "safari14", "ios14"]`，并通过 `updateConfig` 设置 `vite.build.cssTarget` 为同一组目标，避免产物出现媒体范围语法（如 `(width >= ...)`）。
  - **额外产物 `dist/folio-legacy-layers.css` 与 `dist/folio-legacy-86.css`**：`astro:build:done` 调用 `emitFolioLegacyLayersCss(finalDist, logger)`，扫描 `dist/_astro/*.css`（按 `middleware`、`ec.`、其他文件排序），用 PostCSS 提取并扁平化所有 `@layer` 块规则（按 `STARLIGHT_LAYER_ORDER` 排序，忽略无层规则）写入独立的 `folio-legacy-layers.css`；同时收集无层的 Astro 作用域规则（`:where(.astro-*)`、`:where(.folio-sidebar-tree)`），追加到层序产物后用 `postcss-selector-parser` 把简单 `:where()`/`:is()` 降级为普通类或 `:-webkit-any()`、拆分 `:not(:-webkit-any(:lang(...)))`、丢弃无法表达的 `:has()` 与复杂否定，生成 Chrome 86–87 专用的 `folio-legacy-86.css`。**原现代 CSS bundle 完全不改写、不剥层**，因此现代浏览器零影响。
  - **构建成本与运行时加载**：构建期额外成本是对含 `@layer` 或 `:where(` 的 CSS 文件再做一轮 PostCSS 解析与选择器降级（仅产出两份独立回退文件，不重写原 bundle）。运行时 `Head.astro` 注入 `legacyLayerInlineLoaderScript(baseUrl)` 内联引导脚本：检测到 `CSSLayerBlockRule` 立即 `return`（现代浏览器 0 额外请求）；否则 polyfill `Object.hasOwn`、`Array.prototype.at` / `findLast` / `findLastIndex` 与 `String.prototype.at`，再用 `CSS.supports("selector(:where(*))")` 二选一插入指向 `<base>/folio-legacy-86.css`（不支持 `:where()`）或 `<base>/folio-legacy-layers.css` 的 `<link>`（放在首个样式表之前，使无层规则覆盖层叠规则，与现代层叠顺序一致），加载完成后给 `<html>` 写 `data-folio-legacy-ready`，并用 `MutationObserver` 与 `astro:after-swap` 将内联 `<style>` 中的 `@layer` 扁平化、把内联 `:where(.astro-*)` 作用域降级为伴随 `<style data-folio-legacy-layer-copy>` 副本；`astro:before-swap` 把 `<link>` 与 ready 标记带进新文档。包内 `lib/locale.ts` 与 `lib/font-loader.ts` 亦将 `Object.hasOwn` 改为安全的 `Object.prototype.hasOwnProperty.call`。
  - **无脚本可读兜底 `styles/legacy-readable.css`**：开启 `legacyBrowsers` 时随 `customCss` 注入。`@supports not selector(:where(*))` 块为 Chrome 86–87 补正文直接子块排版（无法表达 `:not(:where(.not-content *))` 时的兜底）；`@supports not (color: revert-layer)` 且 `html:not([data-folio-legacy-ready])` 时退化为单栏文档流、隐藏需要 JS 的交互 chrome（`.folio-tip`、`.actions-cluster`、`.folio-htoc`、`.folio-doc-cover` 等）并保留原生答案折叠，确保回退样式未就绪或禁用脚本时仍可阅读。
  - **渐进增强与搜索边界**：旧浏览器扁平层叠是渐进增强——`:has()`、`@container` 等 CSS 特性不做 polyfill；Pagefind 的 WASM 索引在 Chrome 86 等极旧内核上可能不受支持，需要兼容此类内核的站点应自测搜索页或准备静态降级说明。公式层始终保持 KaTeX `output: "mathml"`，绝不切换到 `"html"`。

## 公式与浏览器提示的运行时回退成本

- **`compat.mathmlFallback`（默认随 `legacyBrowsers`）**：`MarkdownContent.astro` 调用 `initFolioMathFallback()`（`lib/kit/mathml-fallback.ts`）。函数三重自检 `perf.katexOutput === "mathml"`、`typeof MathMLElement === "undefined"` 与正文 / 打印区存在带 TeX `<annotation>` 的 `<math>` 后才执行；现代浏览器直接返回，下载 0 字节 KaTeX JS。命中的旧浏览器才动态 `import("katex")` 并单次注入 `katex.min.css`，将 `<math>` 替换为 `.folio-math-fallback` 容器包裹的 KaTeX HTML，并通过串行队列与 `astro:after-swap` 监听器处理切页后的新公式。
- **`compat.browserNotice`**：开启后仅向 `customCss` 加入 `styles/browser-notice.css` 并在 `PageFrame.astro` 挂载 `<BrowserNotice />`（预渲染少量本地化标签与 SVG 图标 `<template>`，运行时才按需构建 `<dialog>`）。检测逻辑（`lib/browser-detector.ts` 的 UA 解析、`lib/browser-notice.ts` 的 `detectUaRisk` 与 `initFolioBrowserNotice`、下载建议 `lib/browser-downloads.ts`）全部在客户端按需执行，跳过 `/print/` 路径与 iframe，对构建产物体积影响极小，且与字帖图集（word-atlas）零耦合。持久忽略标记存储于 `localStorage` 键 `folio-ua-risk-ignored:<kind>`；不支持 `color-mix()` 的极旧浏览器通过 `@supports not (color: color-mix(...))` 显示纯 CSS 回退徽标入口。

## Pagefind 外部 CLI 构建配方（低内存 CI）

Folio 默认**保留 Starlight 内置 Pagefind**（宿主未显式设置 `pagefind: false` 时，插件会把 `DEFAULT_PAGEFIND_EXCLUDES` 与宿主 `pagefind.index.excludeSelectors` 合并）。在低内存 CI 环境中，如果 Starlight 集成内跑 Pagefind 触发 OOM，宿主站点可以显式关闭 Starlight 的 Pagefind 并改用外部 Pagefind CLI 作为构建后步骤：

1. 在宿主 `astro.config.mjs` 的 `starlight({ ... })` 顶层设置 `pagefind: false`。Folio 检测到 `config.pagefind === false` 时会跳过内置 Pagefind 配置合并，不会重新开启它。
2. 在宿主 `package.json` 的 `scripts.build` 中先跑 `astro build`，再执行 `pagefind --site dist`（`pagefind` 包需安装在宿主 `devDependencies`）：

```json
{
  "scripts": {
    "build": "astro build && pagefind --site dist --glob \"**/*.html\" --exclude-selectors \"[data-pagefind-ignore],.folio-related,.folio-tip,.folio-footer,.folio-toc,.folio-htoc,.folio-prefs,.folio-theme-select,.folio-lang-select,.answers-split,.katex-mathml,math annotation\""
  }
}
```

其中 `--exclude-selectors` 列表与 Folio 的 `DEFAULT_PAGEFIND_EXCLUDES`（`index.ts` 中的 12 个选择器）一致；`--glob "**/*.html"` 覆盖默认的 `**/*.{html}`。也可按目录缩小 `--glob`（例如只索引文档路由 `"**/docs/**/*.html"`）进一步降低索引内存。该配方属于宿主构建脚本选择，Folio 不替宿主切换 Pagefind 执行方式。

## 依赖

- 核心零额外依赖（`prosePatch`、`dataStore`）。
- 可选依赖：`svgo`（`build.optimizeSvg`）；`satori`、`sharp`、`@resvg/resvg-js`（`build.og`）。
- `prosePatch` 耦合 Starlight `0.43.x` 的 `.sl-markdown-content` 规则文本，依赖 `peerDependencies: @astrojs/starlight >=0.43.0 <1`。
- 外部 Pagefind CLI 配方需要宿主自行安装 `pagefind`（与 Starlight 使用的 Pagefind 1.6 版本对齐）。
- 兼容 CSS 插件复用包内已声明的 `postcss` 依赖；`mathmlFallback` 动态导入包内已有的 `katex` 依赖。

## 失败模式

- **Starlight 上游规则文本变更**：`prosePatch` 未命中特征选择器时仅告警跳过，不中断构建。
- **侧栏 JSON 拉取失败或版本错位**：`fetch` 非 2xx、6 秒超时中断或标签校验不匹配时均静默回退到 SSR 占位链接，不抛出未捕获异常。
- **缺少可选依赖**：开启 `build.og` 或 `build.optimizeSvg` 但未安装对应 peer 时，动态导入捕获错误并给出安装提示。
- **外部 Pagefind 配方漏配排除项**：关闭内置 Pagefind 后若 CLI 未带 `--exclude-selectors`（或页面缺少 `data-pagefind-ignore`），搜索索引会重新收录页脚、TOC 与公式标注，需在宿主脚本中保留排除参数。

## 验收

- 长文基准页（千级标题）在启用 `perf.prosePatch: "apply"` 后滚动帧中位数 ≤ 60 ms，且逐块布局与未打补丁前 0 px 差异。
- 所有 `build.*` 选项默认关闭时，构建链路无额外副作用且不要求安装 optional peer。
- 长文打印导出 PDF 与正文逐块核对无漏块。
- 开启 `perf.sidebarLazy` 后，`dist/sidebar-data.json` 存在且响应带 `ETag`、304 协商缓存与 `robots.txt` 排除规则；无 JS 折叠分组仍可通过回退链接导航。
- 开启 `compat.legacyBrowsers` 后 `dist/folio-legacy-layers.css` 与 `dist/folio-legacy-86.css` 生成且原 `_astro/*.css` 哈希与内容不变；现代浏览器加载页面时两份回退样式表请求数为 0。

## CDN 缓存头推荐

静态部署到 Cloudflare Pages / Workers、Netlify 或 EdgeOne 等 CDN 时，推荐在 `public/_headers` 为 Folio 生成的静态资产、派生语料与 HTML 路由分层配置缓存头（`stale-while-revalidate` 保证回源期间零阻塞）。注意 `/sidebar-data.json` 已自带 `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` 与 `ETag`，若站点声明同名路由或自定义了该端点，无需在 `_headers` 重复叠加冲突规则：

```text
/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/pagefind/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms.txt
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms-full.txt
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/raw/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/rss.xml
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/sitemap*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/categories/*
  Cache-Control: public, max-age=300, stale-while-revalidate=86400

/print/*
  Cache-Control: public, max-age=300, stale-while-revalidate=86400

/
  Cache-Control: public, max-age=300, stale-while-revalidate=86400
```

> **注意（Cloudflare `_headers` 叠加规则）**：Cloudflare Pages / Workers 会将所有命中的路径规则按顺序**追加拼接**而非覆盖。切勿在顶部写宽泛的 `/*` + `Cache-Control` 规则，否则会与下方的 `/_astro/*` 或 `/pagefind/*` 产生重复且冲突的 `Cache-Control` 响应头；请只为站点实际的内容前缀（如 `/docs/*`、`/posts/*`）逐一声明。
