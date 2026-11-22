# 路线图

> 本文是设计与实施计划。代码规则见 [`AGENTS.md`](../AGENTS.md)，可配置项见 [`reference/options.md`](reference/options.md)。

[English](ROADMAP.en.md) | 中文

## 1. 目标

把 BrushUp 私有站的主题层抽成可安装的 Starlight 主题 `starlight-theme-folio`：配色与版式、顶栏 / 侧栏 / TOC、四档 accent + system、阅读设置、折叠答案、打印导出、20 个 MDX 组件、双语 UI。

发布状态：**暂缓**。先把仓库做到可发布，不 npm、不部署演示站、不提官方 PR。

## 2. 命名

- 列表标题 `Starlight Folio`，npm 包 `starlight-theme-folio`。
- 描述：`A paper-and-ink reading theme: warm light and charcoal dark schemes, a reader-settings panel, and optional answer folding.`
- 视觉来源：纸与墨（暖奶油 / 炭色中性阶 + 粗手绘线），与 Anthropic 编辑插画语言同源。

## 3. 包边界

| 入口 | 内容 | 默认 |
| --- | --- | --- |
| 主包 | 配色、字体切换、版式、chrome、搜索页、ThemeSelect、阅读设置、Kit 组件、en / zh-CN 词条 | 开 |
| `./answers` | `<details data-answer>` 样式与顶栏三态按钮 | 关 |
| `./print` | 打印壳样式、答案汇总、分表 | 关 |
| `./schema` | `tocCompact`、`printable`、`copyable`、`cover` 等 front matter 扩展 | 关 |
| `./categories` | 多级分类页与 sidebar 分组（树由站点提供） | 关 |
| `./build` | OG 生成、构建优化、SVG 优化（见 §6） | 关 |

插件无法修改 content collection schema，`./schema` 必须由使用方在 `content.config.ts` 里 `docsSchema({ extend: folioSchema })` 接入。

### 3.1 分支模型

| 分支 | 只放 | 不放 |
|---|---|---|
| `main` | `packages/starlight-theme-folio/**`、`scripts/**`、`docs/**`、`AGENTS.md`、`README*`、许可证、changesets、CI | 落地页、演示内容、演示图标与插画、截图、部署配置 |
| `demo` | 演示站 Astro 应用（`astro.config.*`、`src/**`、`public/**`）、演示内容、落地页、图标与插画、截图、部署配置 | 主题源码（从 main 的包消费） |

- 同步方向 `main` → `demo`；主题改动先落 main，demo 只跟随。
- 演示站文件永不进 main；主题文件不在 demo 单独改。
- 文档由 main 维护，demo 通过 loader 消费，不复制。
- 过渡期 main 上的 `astro.config.mjs` 与 `src/` 是临时开发壳，`packages/` 落地后删除。

## 4. 迁移清单

**直接搬**：`palette.css`、`fonts.css`、`kit-base.css`、`doc-prose.css`、`kit.css`、20 个 Kit 组件、`BlockToc`、`SidebarSublist`、`Sidebar`、`MobileTableOfContents`、`ThemeProvider`（空壳）、`MobileMenuFooter`、`toc.ts`、`reader-prefs.ts`、`sliding-indicator.ts`、`question-fold.ts`、图标 SVG。

**改造后搬**：`Header`（导航配置化）、`Head`（拆出主题引导与按需 CSS）、`PageTitle`（删站点动作、打印按钮移交 print）、`ThemeToggle`（拆 ThemeSelect + 设置面板）、`Search` + `/search` 页（injectRoute）、`MarkdownContent`、`ReaderTip`、`Footer`、`answers-appendix`、`starlight-custom.css`（拆 layout / chrome / base）、`print-page.css`、`rehype-image-attrs`、`rehype-figure-math`。

**只进演示站**：主页、分类 / 标签 / 归档页、404、演示插画、`categoryMap`、`sidebar.ts`。

**不进仓库**：文章与真题、配图、音视频、词库、llms / pagefind 产物、OG 产物、站点验证文件、MCP 端点、图床配置、SEO 站点策略。

## 5. 硬问题

1. **图标静态资源**：npm 包写不进用户 `public/`，改 `assets/icons/*.svg` + `?url`；同时合并两套图标来源。
2. **顶栏导航**：原实现写死站点路由与中文，必须变成 `nav` 选项，文案走 `t()`。
3. **命名空间**：`--bu-*` / `bu-*` / `data-bu-*` 全部改 `--folio-*`，不做旧键兼容。
4. **四色主题**：Starlight 只认 `light | dark`，靠 Head 早期脚本 + 空 `ThemeProvider` 接管；用 `peerDependencies` 与 `starlight-latest` 矩阵兜住版本漂移。
5. **front matter**：`tocCompact` 等字段必须走 `./schema`，否则被 zod 静默剥离。
6. **字体授权**：Maple Mono OFL-1.1 可发；来源不明子集不发。
7. **打印路由**：`print` 选项默认关，开启时注入并检测冲突。
8. **Starlight 内部耦合**：`SidebarPersister`、虚拟组件、`.sl-markdown-content` 选择器都要锁定版本区间。
9. **体积**：主包 CSS 目标 ≤ 2500 行，按 layout / chrome / prose / kit 拆分。
10. **泄漏面**：演示站与截图不得出现私有内容；构建增强不得把站点数据写进包。
11. **搜索**：入口与页面必须同批发布，禁止只搬按钮。
12. **中文字面量**：组件内全部走 `t()`，CI 扫描非 `/zh` 路径的 CJK。
13. **参考实现版本漂移**：参考仓锁 Starlight 0.42.6，本仓 0.43.x，移植前逐个对 props。
14. **多级分类**：树、分类页、sidebar 三处必须同源，禁止各写一份；分类名与路由不得写死。
15. **内容门禁**：中文排版与答案泄漏必须机器检查，不能只靠审阅；脚本见 `scripts/`。

## 6. 构建与超大文档优化（新增，全部配置开关）

BrushUp 的构建链里与主题通用、且与内容无关的三块，随包提供但**默认关闭**。开关形状见 [`reference/options.md`](reference/options.md#构建增强)。

### 6.1 OG 分享图

- 做法：`astro:build:done` 后读渲染清单，用 `worker_threads` 并行渲染文章分享图；satori 出 SVG，sharp 编码 JPEG（mozjpeg q78，渐进式 4:2:0）。
- 设计稿 1200×630，输出按比例缩到 900×473；标题按 2 行、描述按 3 行截断，标签单行；标题哈希决定连续色域，同题恒定。
- 开关：`build.og`（默认 `false`）。开启后可配 `outDir`、`scale`、`concurrency`、`fonts`。
- 依赖：`satori`、`sharp`、`@resvg/resvg-js` 作为需要时才安装的 optional peer；未安装时给出可读报错，不阻断构建。
- 约束：字体必须自带子集或由使用方提供；产物不进仓库；不得读取文章正文以外的私有数据。

### 6.2 构建性能

- **正文 CSS 性能补丁**：把 Starlight 三条近似 O(n²) 的正文选择器替换为等价标签选择器。原文缺失时**告警跳过**，不阻断构建。开关 `build.prosePerfPatch`（默认 `false`）。
- **data-store 外置**：build 期绕过 Vite 对超大 `.astro/data-store` 分片的二次打包，改为按需外部化。开关 `build.dataStore: 'auto' | 'externalize' | 'off'`（默认 `'auto'`）。
- **渲染延后**：`deferRender` 只用于 dev / check，build 保持 eager，靠 `.astro/data-store` 跨构建复用。此项由使用方的 content 配置决定，主题只给文档建议。

### 6.3 正文 SVG 优化

- 做法：build 后遍历 `dist/**/*.html` 的内联 `<svg>`，逐块跑 SVGO（`preset-default` + `multipass`），优化后不更小则保留原文；单块失败原样保留。
- 必须关闭 `cleanupIds`（会断 `aria-labelledby` 引用）与 `removeDesc`（图注可能在 `<desc>` 内）；`<script>` / `<style>` 字面量、KaTeX 公式图形不参与。
- 开关 `build.optimizeSvg`（默认 `false`）；依赖 devDependency `svgo`。
- 验收：优化前后两张大图逐像素比对，最大通道差 ≤ 1。

### 6.4 超大文档（运行时与样式）

- **正文选择器补丁**：Starlight 三条近 O(n²) 规则换标签选择器；`perf.prosePatch` 默认 `'warn'`，显式 `apply` 才改 CSS，上游不匹配告警跳过。
- **屏外渲染**：答案块、块级公式、表格、引用、代码块、顶层段落列表用 `content-visibility: auto` + `contain-intrinsic-size`；仅 screen，print 关闭。
- **DOM 体积**：`headingLinks: false`；图标外置 `?url`；`transition:animate="initial"`。
- **运行时不重排**：TOC 偏移缓存 + rAF 二分；答案批量开关 rAF 合批；首屏几何测量延后到 rAF。
- **KaTeX**：`perf.katexOutput` 默认 `html`，去掉每公式 MathML 副本。

### 6.5 验收基线

| 指标 | 目标 |
| --- | --- |
| 长文滚动帧 | ≤ 60 ms（58k 节点页） |
| 内联过渡 CSS | ≤ 0.2 MB |
| 公式页体积 | brotli −28% |
| 打印完整性 | 长文导出无漏块 |

## 7. 分类与搜索

### 7.1 多级分类

- 站点维护最多三级的分类树，主题提供分类页与 sidebar 分组，不内置任何具体分类名。
- 文章归属按文档 id 的目录段最长前缀匹配，与 front matter 无关；分类页与 sidebar 必须用同一棵树。
- 路由：`/categories`、`/categories/{l1}`、`/categories/{l1}/{l2}`、`/categories/{l1}/{l2}/{l3}`；叶子页直接列文章。
- 分类页 `pagefind: false`；旧路径重定向由站点负责。契约见 [`subsystems/categories.md`](subsystems/categories.md)。

### 7.2 搜索 UI

- `search: 'page'` 注入独立 `/search` 页，直连 Pagefind 索引；入口与页面同批发布。
- 输入防抖、请求 token 丢弃旧结果、`?q=` 预填、`Esc` 清空、返回上次搜索、每页 10 条。
- 分类 chip 多选，窄屏折叠、宽屏 sticky；动态节点样式 `is:global`，类名 `folio-search-*`。
- 契约见 [`subsystems/search.md`](subsystems/search.md)。

## 8. 字体切换

中文与西文两组独立选择，组合成一个正文栈；所有随包字体只用 woff2。

| 组 | 选项 | 来源 |
| --- | --- | --- |
| 中文 | 宋体 | 系统 `Songti SC` / `SimSun` / `Noto Serif CJK SC` |
| 中文 | 霞鹜新致宋 | 随包 woff2 + 宋体回退 |
| 中文 | 黑体 | 系统 `PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC` |
| 中文 | Maple CN | 随包 woff2 + 黑体回退 |
| 中文 | 霞鹜文楷 | 随包 woff2 + 楷体回退 |
| 西文 | 衬线 | 系统 `Georgia` / `Times New Roman` |
| 西文 | 无衬线 | 系统 `-apple-system` / `Segoe UI` / `Roboto` |
| 西文 | 等宽 | 随包 Maple Mono woff2 |

- 组合规则：`--sl-font: var(--folio-font-latin), var(--folio-font-cjk), 通用回退`；代码块与 kbd 固定等宽，不跟随西文选择。
- 面板：调色板面板（外观与阅读设置）新增「字体」分组，两个原生 `select`，标签走 `t()`；键 `folio-font-cjk` / `folio-font-latin`，属性 `data-folio-font-cjk` / `-latin`。
- 字体面：`woff2` 路径必须以 `.woff2` 结尾，否则启动报错；`@font-face` 统一 `font-display: swap`，可选 `unicode-range` 切片。
- 加载：系统栈不产生请求；随包字体只在被选中时拉取；只 preload 拉丁等宽一份。
- 体积：CJK 全量单族约 10 MB，不进包；按 GB2312 + 常用标点切片，每族 4–6 MB 封顶；默认包只带拉丁等宽（约 120 KB）。
- 打印：打印壳读同一组键与变量，导出 PDF 与屏幕选中字体一致。
- 许可：新致宋为 IPA Font License 1.0（子集化视为修改），文楷为 OFL 1.1（保留字体名），Maple 为 OFL 1.1。

契约细节见 [`subsystems/fonts.md`](subsystems/fonts.md)。

## 9. 文档与演示站

- 文档骨架：`docs/{user, develop, reference, subsystems}` + `docs/i18n/`；中文为默认，英文镜像 `.en.md`，配对记录 `.i18n.yaml`；门禁 `scripts/i18n-check.mjs`。
- 内容门禁：`scripts/check-cjk.mjs`（全角引号、半角标点）、`scripts/check-answers.mjs`（裸 details、手写控件、可见答案）；统一入口 `bun run check:docs`。
- 演示站分四层：`/` 首页、`/docs`（直接消费仓库 `docs/`，树一一对应）、`/examples`（九个活示例）、`/changelog`；中文镜像 `/zh/**`。这些文件只在 `demo` 分支，部署暂缓。
- 官方截图要求：1280×720 PNG，明暗各一张，命名 `<name>-light.png` / `<name>-dark.png`。

## 10. 多语言

- 主题自带 en / zh-CN 词条，用 `i18n:setup` 的 `injectTranslations` 注入；组件文案一律走 `Astro.locals.t()`。
- 语言切换复用 Starlight 内置 `LanguageSelect`，只放顶栏右侧；覆写 Header 时必须把它放回去。
- 可选 `langPref`：只在用户显式选过语言时按 `folio-lang` 重定向；禁止 IP / `Accept-Language` 自动跳转。
- 使用方负责内容镜像与 sidebar `translations`；`/search` 与打印页自己解析 locale。

## 11. 插画

风格沿用 Anthropic 编辑插画的三层结构：满版不透明色底 + 不规则象牙白承载形（55%–80%）+ 近黑粗手绘线（ink `#141413` / carrier `#FAF9F5`）。一次只用一个强调色族。

- 交付：主页四张 feature 插画（160×160）、Hero（560×440）、空状态（200×200）、OG 片段（1200×630）。
- SVG 约束：只用 `path` / `rect` / `circle`；`stroke-linecap="round"`；同图 3 档线宽；禁滤镜、渐变、`<text>`、外链；颜色走 `var(--art-*)`。
- 暗色只压深色底（L 降 8–12 点），承载形与线条不反相。

## 12. 分阶段

| 阶段 | 内容 | 完成判据 |
| --- | --- | --- |
| P0 | 仓库骨架、插件壳、演示站最小页、建 `demo` 分支 | `bunx astro build` 通过 |
| P1 | 皮肤、ThemeSelect、`/search` 页、分类页与 sidebar 分组 | 四档 + system 切换正确，搜索与三级分类可用 |
| P2 | 阅读设置、accent、折叠答案、Kit、i18n 词条、四个 Markdown 插件、内容门禁脚本、字体切换 | 中英切换正确，字体切换与打印一致，`check:docs` 全绿 |
| P3 | 打印入口 | `/print/...` 可用，导出 PDF 白底黑字 |
| P4 | 构建增强（OG / 性能补丁 / SVG 优化） | 三个开关默认关闭，开启后各自可验收 |
| P5 | 演示站内容、插画、截图、changeset、README | 仓库达到可发布状态 |

## 13. 发布清单（暂缓执行）

1. npm 发布（`publishConfig.access: public`，`keywords` 含 `starlight`、`starlight-theme`、`withastro`）。
2. 演示站上线，README 与 `homepage` 指向它。
3. 官方 demo 工程装包，1280×720 截明暗两图。
4. PR 追加到 `withastro/starlight` 的 themes 列表末尾。
5. 许可证：MIT + `THIRD-PARTY-LICENSES.md`。

## 14. 决策表

| 议题 | 决定 |
| --- | --- |
| 名称 | Starlight Folio |
| 范围 | 全量：皮肤 + 阅读设置 + 四档 accent + system + 折叠答案 + Kit 全量 + 打印 + 双语 |
| 语言 | 双语：`root` = English，`zh` = 简体中文 |
| 搜索 | 独立 `/search` 页（Pagefind），UI 契约见 §7.2 |
| 分类 | 多级分类页 + sidebar 分组，树由站点提供，契约见 §7.1 |
| 内容门禁 | 中文排版 / 答案泄漏 / 双语配对三条脚本，`bun run check:docs` |
| 图标 | `?url` 引用独立 SVG，不引入 astro-icon |
| 主题选择 | 项目风格下拉菜单，`system` 首位 |
| 字体 | 中文五档（宋体 / 新致宋 / 黑体 / Maple CN / 文楷）+ 西文三档（衬线 / 无衬线 / 等宽），全部 woff2 |
| 构建增强 | OG / 正文 CSS 补丁 / SVG 优化，全部默认关，配置文件开关 |
| 许可 | MIT；字体 OFL-1.1、图标 ISC / MIT 单列 |
| 发布 | 暂缓 |
