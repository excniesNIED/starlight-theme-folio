---
title: 变更记录
description: starlight-theme-folio 的分版本演进记录、破坏性变更、迁移步骤与相关文档索引。
---

本文记录 `starlight-theme-folio` 的重要版本演进。当前包版本为 `0.1.0`（尚未发布至 npm），基线提取之后的持续演进统一归入 `[未发布]`，`[0.1.0]` 保留首次独立提取基线，严格区分已落地事实与后续规划。

## [未发布]

### 新增

- **SEO 与 GEO 子系统（`seo.*` / `geo.*`）**：
  - `Head.astro` 默认启用基础 SEO（标题去重与 `homeTitle`、结构化 OG / Twitter 元信息、中文社媒标签、Schema.org JSON-LD `Organization` / `WebSite` / `BlogPosting` / `BreadcrumbList`、`unlisted` 自动 `noindex`、多引擎站点验证），并自动注入零冲突的 `/robots.txt` 与零依赖 `/rss.xml`。
  - 按需开启 GEO：`/raw/[...id].md` 与 RFC 8288 `<link rel="alternate" type="text/markdown">`、标题区「问问 AI」分裂菜单（4 个 Web AI 入口与 8 个 Agent 协议链接）、构建期 `dist/llms.txt` / `llms-full.txt` / `llms/{category}.txt` 导出，以及配套 12 种平台自建指南的 MCP `catalog.js` / `bodies.js` 语料生成。
  - 共享提示词生成器 `lib/ai-prompts.ts`：当文章声明 `copyable: false` 或显式 `printable: false` 时，自动在「问问 AI」与 `McpExample` 提示词中附加“禁止复制、转述或整段输出本站受保护内容”约束；普通文章不带该约束。
- **自定义下拉菜单与共用激活指示器**：
  - 以纯图标自定义下拉菜单覆写 `LanguageSelect`，取代原路线图中“复用 Starlight 内置语言选择器”的计划。
  - 阅读设置面板的中西文字体选择由原生 `<select>` 重写为无障碍自定义 `listbox`，并与 `ThemeSelect`、`LanguageSelect` 共用 `.folio-menu-option` 左侧主题色激活导轨（移除右侧对勾）。
- **补齐第 6 款中文字体（霞鹜新晰黑）**：注册 `xi-hei`（`LXGW Neo XiHei`），接入按需 `cn-font-split` 切片样式表（`font-display: swap`，IPA Font License 1.0）及系统黑体回退栈。
- **可配置 2×2 页脚与延迟 Umami 统计（`footer.analytics`）**：将追踪脚本与浏览量 / 在线人数查询下沉为主题原生能力，统一延迟至 `window.load` 之后的空闲时段加载，支持 `localStorage["umami.disabled"] === "1"` 静默退出、60s 缓存与 6s 超时。
- **统一语言与 404 子入口**：新增 `starlight-theme-folio/locale` 与 `starlight-theme-folio/i18n` 子路径导出，统一 `/search`、`/print`、`/categories` 与自定义 `404` 页面的语言上下文解析，并提供 `buildNotFoundLocaleManifest` / `syncNotFoundLocale`。
- **内容与组件增强**：
  - 支持围栏式多标签代码块（`<!-- folio-code-tabs -->` 经 `remarkCodeTabs` 转换并共用 `CodeBlock` 运行时），新增用于 Hero 安装区的 `compact` 紧凑形态。
  - 新增触屏与键盘均可达的缩写释义浮层（`remark-abbreviations`）。
  - 新增构建期未分类门禁 `categories.onUncategorized`（`"off" | "warn" | "error"`）与图标资产完整性检查脚本 `scripts/check-icons.mjs`（覆盖 59 枚外置 SVG，含 LobeHub MIT 协议 AI 品牌图标）。
  - 演示站将 22 个 Kit 组件拆分为 `examples/kit/` 下的 5 篇分类双语参考文档。
- **同步 BrushUp 11.24–11.27 全量 UI、公式、表格、打印与导航增强**：
  - **第 22 个 Kit 组件（`SelectDropdown`）**：采用 `position: fixed` 视口防裁切与自动上翻、共享 `.tab-glider` 滑动高亮、完整键盘导航与编程控制 API（`lib/select-dropdown.ts`）；同步新增 `Badge variant="ink"` 墨色胶囊、`LinkCard` 图标属性与插槽、`PostRows` 紧凑文章行、`x` / `copyright` 页脚图标（61 枚外置 SVG 校验通过）、页脚动态年份同步与可选 `footer.poweredBy`。
  - **八色荧光高亮与 CelestPlume 提示框**：将 `remark-marker` 扩展为深浅/打印三端校准的八色高亮（`yellow`、`orange`、`blue`、`cyan`、`green`、`purple`、`red`、`accent`）与语义别名（`note` 映射紫色、裸写法默认 `orange`），并通过共享 `styles/callout.css` 统一屏幕与打印端提示框风格。
  - **智能表格排版（`markdown.tableLayout`）与三态表格显示**：新增 `rehype-table-layout`（`.folio-table-wrap`、紧凑/定宽/密集分档与 `<wbr>` 软断点），与阅读设置三态表格开关（自适应 / 拉伸铺满 / 左右滑动，`folio-table-mode`）联动。
  - **默认零 CSS 开销 MathML 公式**：将 `perf.katexOutput` 默认值切换为 `"mathml"`，随包内嵌 `Latin Modern Math` WOFF2（附 GUST 许可）与轻量 `styles/mathml.css`，彻底省去 `katex.min.css` 开销并在 Pagefind 默认排除 `.katex-mathml` 与 `math annotation`。
  - **打印 PDF 缺图修复与三档图幅**：打印前自动将懒加载图片提升为 `loading="eager"` 并等待解码（`waitForPrintImages`），新增紧凑 / 适中 / 原宽三档打印图片尺寸（`folio-print-img-size` 与 `?img=`）、单栏 `column-count: auto`、全宽 `border-collapse` 表格、拆分式标题/答案分页保护及加宽纵向时间线年份列。
  - **移动抽屉、分类、分页与 404 强预测**：通过 `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` 重写 `<50rem` 窄屏抽屉（`data-folio-mobile-nav="open"` 与 `.main-frame` 焦点陷阱，彻底绕开 iOS Safari Popover 冲突），抽取共享 `styles/scrollbar.css`；升级 `CategorySubTree`（L2/L3/L4+ 1/2/3 列分格卡）、互斥 `CategoryCard`、单外框圆角双列 `Pagination` 与 `RelatedPosts`（混合 IDF 打分 + 构建期确定性高度配对），新增 `lib/url-prediction.ts` 实现 404 URL 预测、「最可能」`ink` 徽标、`footer.relatedPosts.pathAliases` 与 1/2/3 列子分类网格。
  - **深炭色暗黑模式与正文节奏**：将暗色画布调整为 `#161512`（`theme-color: #1d1c18`）、提升暗色 `::selection` 与 `.tab-glider` 对比度，正文行高统一为 `2.05`、默认段距档位为 `1.3em`，并将 `<meta name="theme-color">` 提前至 `Head` 预绘制脚本之前。
  - **CDN 缓存头部署指南**：在 `docs/subsystems/build-perf` 补充 `/llms*`、`/raw/*`、`/rss.xml`、`/sitemap*`、`/categories/*`、`/print/*` 与 `/pagefind/*` 分层 `Cache-Control` 建议及 Cloudflare `_headers` 叠加避坑说明。

### 变更

- **默认字体与候选顺序**：默认中文调整为 `hei`（黑体）、默认西文调整为 `mono`（等宽），通过显式默认字段解析而非依赖数组下标；中文候选顺序调整为黑体、宋体、霞鹜文楷、霞鹜新致宋、霞鹜新晰黑、Maple CN，西文顺序为等宽、无衬线、衬线。
- **字体码位隔离与按需切片加载**：所有内置西文字体严格限定 `LATIN_UNICODE_RANGE`，确保中英文切换互不串扰；中文 WebFont 由原计划的全量随包 `.woff2` 演进为按需加载的 `cn-font-split` 切片样式表（首屏零外部字体请求）。
- **打印字体层与附录一致性**：引入独立的 `--folio-print-font-{body,heading,ui,mono}` 打印字体角色，并在阅读面板与独立打印壳之间统一答案存在判定及 `[hidden]` 显隐语义。
- **搜索与分类解析契约**：先剥离语言前缀再匹配分类树，实现按语言隔离的 Pagefind 1.6 索引、多级分类 OR 筛选芯片与章节 `sub_results` 命中，并将 `MCP 指南` 与 `变更记录` 完整纳入顶级分类。
- **Kit 组件与外壳重构**：
  - 重写 `Timeline` 统一屏幕 / 全屏 / 打印三端视觉；按“圆点中心到下一项顶部”重写 `Steps` 连接线几何（兼容无背景图形打印）。
  - 参考分类卡片瀑布流将 `CardGrid` 与 `/categories` 索引页重写为列式自适应多列布局（`column-count: 2/3`），消除不等高卡片行留白并保留打印防断卡约束。
  - 将 `McpExample` 复制载荷与轮播动画彻底解耦，固定输出含站点绝对域名与可替换占位符的两行模板，复制反馈改为零尺寸抖动的图标原地切换。
  - 将 `RelatedPosts` 升级为最多 6 条的共享推荐引擎，同时支持正文与 404 路径线索；统一顶栏控件圆角为 8px（`--folio-radius-control`）、下拉选项为 6px。
  - 重写 `ImageZoom` 灯箱尺寸约束、焦点恢复与加载失败占位；统一 `Preview` 默认插槽与 `title` 接口。
- **文档体系与品牌口径**：围绕“纸与墨的长文阅读体验 + 高性能文档框架”统一重写包描述、自述文件与首页文案；在完成逐项内容归属迁移后移除独立 `docs/ROADMAP.md` 与 `docs/DEMO-ROADMAP.md`。

### 修复

- **阅读设置与打印控制联动**：补齐 `.folio-prefs-section[hidden]` 与 `.print-control[hidden]` 规则，确保“自动识别分表”与“并排组数”仅在汇总模式及对应勾选条件下显示。
- **打印答案汇总页**：移除 `.print-answers-appendix` 对旧 `.is-active` 类的依赖，统一由 `[hidden]` 控制显隐；在 `#print-answers-list` 补写 `data-format="table" | "list"` 防止多栏打印切裂分表，并对齐 `.print-appendix-*` 列表与简答题选择器。
- **全仓双图标工具按钮**：移除 `.folio-code-toolbtn svg` 上多余的 `display: block` 特异性规则，修复时间线复制按钮默认同时展示双图标的问题；将 `Mermaid` 复制按钮升级为双图标加 `WeakMap` 定时器（消除双击卡死）、为 `EncryptedContent` 补齐 `Icon.eyeOff` 与 `aria-pressed`，并加固 `PageTitle` 复制图标选择器。
- **视图过渡与静态 404**：在 `astro:before-swap` 同步拷贝 `data-folio-default-*` / `data-folio-valid-*` 字体属性；修复静态 404 页面连字符接数字导致 `dataset` 读取失效的问题；确保灯箱触发图具备 `tabindex` 以稳定恢复焦点；修复客户端 `PageTitle` 对绝对 `aiReadHref` 的重复前缀拼接；拦截 Vite `assetsInlineLimit` 防止 SVG 雪碧图标被内联为 `data:` URI。
- **打包依赖与格式门禁**：在 `packages/starlight-theme-folio/package.json` 显式声明运行时 `hast-*` / `unist-*` 依赖，并在 `.prettierignore` 豁免 `.mdx` 以保护 JSX 内嵌 Markdown。

### 破坏性变更

- **`perf.prosePatch` 取代草案 `build.prosePerfPatch`**：早期路线图草案中的 `build.prosePerfPatch` 从未发布，统一使用 `perf.prosePatch`（`"off" | "warn" | "apply"`，默认 `"warn"`）。
- **字体资源启动期强校验**：在 `fonts` 中声明非内置 WebFont `family` 时，若未提供 `woff2` 或 `stylesheet`，构建启动阶段将直接报错拦截。
- **移除 `printable` 默认 `false`**：`folioSchema` 将 `printable` 改为 `z.boolean().optional()`（省略为 `undefined`，视作普通文档），确保仅显式设置 `printable: false` 或 `copyable: false` 的受保护文章触发 AI / MCP 提示词守卫。
- **原生页脚统计配置**：`footer.analytics` 取代消费侧二次包装 `Footer` 组件以接入 Umami 统计的旧方案。

### 迁移说明

1. 确认 `astro.config.mjs` 已开启 `scopedStyleStrategy: "where"`，并在启用 Folio Markdown 插件时配置 `markdown: { processor: unified({}) }`。
2. 确认 `src/content.config.ts` 使用 `docsSchema({ extend: folioSchema })` 扩展内容集合校验。
3. 若站点此前通过自定义包装 `Footer.astro` 注入 Umami 脚本，请将 `websiteId`、`shareUrl` 与 `scripts` 迁入 `folio({ footer: { analytics } })` 并删除自定义包装组件。
4. 若站点在 `fonts` 中注册了自定义中 / 西文 WebFont，请为每条自定义 `family` 提供 `woff2` 或 `stylesheet`；若希望沿用原默认“宋体 + 衬线”，请显式配置 `fonts.default: { cjk: "song", latin: "serif" }`。
5. 将指向原 `/docs/roadmap/` 的书签或站内链接更新为 `/changelog/` 或 `/docs/subsystems/`（演示站已配置 `/docs/roadmap` 与 `/zh/docs/roadmap` 静态重定向）。

### 相关文档

- [安装与集合接线](/zh/docs/user/installation/)
- [选项参考](/zh/docs/reference/options/)
- [设计令牌](/zh/docs/reference/tokens/)
- [子系统契约索引](/zh/docs/subsystems/)
- [MCP 自建部署指南（12 种平台）](/zh/docs/user/mcp-deployment/)

## [0.1.0] — 初始提取基线

### 新增

- **独立主题包与子路径导出**：完成 `starlight-theme-folio` 首次独立提取，提供 `.`、`./schema`、`./kit`、`./answers`、`./print`、`./categories` 与 `./build` 子入口。
- **纸墨配色体系**：内置灰、绿、米、深四套低疲劳纸墨色阶及跟随系统联动、对角线 View Transition 擦除动效，并通过空 `ThemeProvider` 覆写避免 Starlight 原生双态脚本覆盖四色主题。
- **阅读设置与外壳覆写**：提供 `ReaderPrefs` 面板（栏位布局、正文宽度回收、页头区域开关、字号与段距滑块、独立字体切换），并覆写 `Head`、`Header`、可折叠 `Sidebar` 与桌面原生 popover 抽屉、滚动零回流 `BlockToc`（含 `tocCompact`）、`PageTitle` 视差封面、`MarkdownContent`、`ReaderTip`、`Pagination`、`RelatedPosts` 与 `Footer`。
- **折叠答案与白纸打印**：确立 `<details data-answer>` 契约、顶栏三态开关、四态默认显示、文末答案汇总，以及内置路由冲突检测的独立白纸黑字 `/print/[...slug]` 打印壳。
- **搜索、分类、组件库与 Markdown 扩展**：注入独立 Pagefind `/search` 页与多级 `/categories` 路由；提供 21 个零框架 MDX Kit 组件（`Tabs`、`TabItem`、`Steps`、`FileTree`、`CardGrid`、`CodeBlock`、`Timeline`、`Accordion`、`AccordionItem`、`Preview`、`PropsTable`、`Badge`、`Kbd`、`Icon`、`LinkCard`、`GitHubCard`、`BilibiliCard`、`BilibiliVideo`、`YouTubeVideo`、`EncryptedContent`、`McpExample`）、Markdown 扩展插件集（`includes`、`marker`、`abbreviations`、`imageZoom`、`figureMath`、`mermaid`、`imageAttrs`）与 Expressive Code 插件。
- **超大文档工程与内置双语**：提供 `perf.*` 优化开关与可选 `build.*` 钩子（`og`、`dataStore`、`optimizeSvg`），通过 `i18n:setup` 注入内置 `en` / `zh-CN` 词条，并配套零依赖 `check:docs` 文档与内容门禁。

### 破坏性变更

- **全新 `--folio-*` 命名空间**：全仓样式变量、DOM 类名、属性与 `localStorage` 键统一使用 `--folio-*` / `folio-*` / `data-folio-*`，不兼容任何私有源仓前缀。
- **运行基线要求**：要求 Astro 7（`>=7.0.0 <8`）、`@astrojs/starlight >=0.43.0 <1` 并开启 `scopedStyleStrategy: "where"`。

### 相关文档

- [仓库地图](/zh/docs/develop/repo-map/)
- [验证与性能基线](/zh/docs/develop/testing/)
