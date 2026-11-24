# AGENTS.md

> 本仓库面向 AI 智能体与人类贡献者共同维护。以下为**强制约定**，违反视为缺陷，提交前修复。
>
> 文档导航见 [`README.md`](README.md)；目录职责见 [`docs/develop/repo-map.md`](docs/develop/repo-map.md)；
> 子系统契约见 [`docs/subsystems/index.md`](docs/subsystems/index.md)；文档协作规则见 [`docs/i18n/README.md`](docs/i18n/README.md)。

## 1. 中文文档标点（强约束）

中文正文中的引号必须使用全角中文引号：`“ ” ‘ ’`，不得使用半角 `" '`。

- 适用：中文段落夹注、题干式强调、中文引文。
- 不适用（保留 ASCII）：代码块与行内代码、HTML / JSX / Astro 属性、YAML / JSON front matter、URL 与路径、Markdown 链接 title、纯英文短语。
- 扫描：命中 `[\u4e00-\u9fff]"` 或 `"[\u4e00-\u9fff]` 即违规。
- 修复：按代码围栏状态分段替换 `"` → `“`/`”`，替换后核对成对位置；不要用 `sed s/"/"/g`（空操作）。

## 2. 中文排版（强约束）

- 中英文之间、中文与数字之间加空格：`在 Astro 上`、`共 20 个`。
- 数字与单位之间加空格：`10 Gbps`；角度与百分比不加：`90°`、`15%`。
- 全角标点与其他字符之间不加空格。
- 使用全角中文标点；完整英文句子用半角标点。
- 专有名词保留官方大小写：`GitHub`、`TypeScript`、`Starlight`、`Astro`。
- 链接两侧留空格：`请 [提交 issue](#) 之后`。
- 标题只用 `#` 起始，禁止 Setext（`===` / `---`）风格。

## 3. 约定式提交（强约束）

格式 `<type>(<scope>): <subject>`，遵循 [Conventional Commits 1.0.0](https://www.conventionalcommits.org/zh-hans/v1.0.0/)。

- type：`feat` / `fix` / `docs` / `style` / `refactor` / `perf` / `test` / `build` / `ci` / `chore` / `revert`。
- scope 常用：`theme`（插件与组件）、`styles`、`docs`、`i18n`、`ci`、`deps`。
- subject 中文或英文均可，同一仓保持一致，不超过 50 字，不以句号结尾。
- body 说明动机与行为差异；破坏性变更用 `!` 或 `BREAKING CHANGE:`。

### 按功能 / 模块拆分提交（强约束）

- 一次提交只做一个功能或一个模块；跨模块改动拆成多次提交。
- 模块与 scope 对应：`theme`（插件装配）、`chrome`（Header / Sidebar / TOC）、`theme-select`、`fonts`、`categories`、`search`、`answers`、`print`、`markdown`、`kit`、`build`、`docs`、`i18n`、`ci`、`deps`。
- 文档三件套与其描述的模块同一次提交；纯文档修正单独 `docs(...)`。
- 格式化、依赖升级、重命名不与功能混提。
- 契约先行时（先改文档再改代码），允许两阶段提交，但每个阶段仍按模块拆分。

## 4. 组件与样式硬规则（强约束）

- **`.not-content` 隔离**：所有自定义 UI 组件根节点必须带 `not-content`，内部按钮 / 标签 / 标题 `margin: 0 !important`，否则 Starlight prose 的 `margin-top` 会撑坏布局。
- **图标不内联图形**：图形只存在于独立 `.svg` 文件，组件用 `<use href>`；主题包内路径走 `?url` 导入。禁止在组件里写 `<path>` / `<circle>` 图形。
- **代码块复制反馈**：纯图标原地切换对勾，禁止浮层文字；`feedback { display: none !important }`，按钮尺寸不得变化。
- **卡片**：`text-decoration: none !important`（禁虚线下划线）；列宽弹性，不写死像素；打印时 `break-inside: avoid`。
- **Tab 组**：一律 `data-sliding-tabs` + `data-glider-active` + 共享 `.tab-glider`，不另写滑动逻辑。
- **滚动条**：全局 4px 细滚动条（thumb 18% 前景色，hover 32%）；组件自行隐藏滚动条的选择器不得被更高特异性覆盖；不要恢复系统默认宽度。
- **滚动驱动动效**：`animation-timeline` / `animation-range` 必须全量拆成 longhand，禁止 `animation` 简写（压缩器会合并成非法值）。
- **视图过渡**：新增 `transition:name` 必配 `transition:animate="initial"`；`astro:before-swap` 包装 `event.swap` 写回 `data-theme`，内联主题脚本按 `window.StarlightThemeProvider =` 精准移除。
- **Starlight 版本**：`scopedStyleStrategy: 'where'`，锁定 `peerDependencies: @astrojs/starlight >=0.43 <1`。

## 5. 主题契约（强约束）

- **折叠答案**：正文必须写 `<details data-answer>`，禁止裸 `<details>`；答案不得出现在题面可见处；一键展开由顶栏按钮提供，正文禁止手写控件块。
- **打印**：`print` 选项默认关；开启才注入 `/print/...` 路由，构建期检测路由冲突并报错。非打印页不接管 `Ctrl+P`。
- **TOC**：`_top` 合成根必须排除；H2→H4 跳档时 5px 列留白，不补悬空引导线；`tocCompact` 字段缺失或非法一律静默无效。
- **ThemeSelect**：覆写 Starlight `ThemeSelect`，渲染项目风格下拉菜单；`system` 恒在首位，条目由 `accents` 决定；`html[data-theme]` 四值 + `html[data-mode]` 派生亮暗。
- **字体切换**：中文 / 西文两组独立；`--sl-font` 组合为 `latin, cjk, 通用回退`；代码与 kbd 恒用等宽；随包字体只允许 woff2（路径非 `.woff2` 启动报错）；系统栈零字节，只 preload 拉丁等宽；打印壳读同一组键。
- **多级分类**：树由站点提供，分类页与 sidebar 必须消费同一份；文章归属按文档 id 目录段最长前缀匹配；分类名与路由不得写死；分类页 `pagefind: false`。
- **搜索**：保留独立 `/search` 页（Pagefind），由 `injectRoute` 注入；入口与页面必须同批迁移，禁止只搬按钮；请求 token 必须丢弃旧结果。

## 6. 命名与依赖（强约束）

- 命名空间：CSS 变量 `--folio-*`、类名 `folio-*`、`data-folio-*`、localStorage `folio-*`。仓库内不得出现 `--bu-` / `cp-` / `celplume-` 残留。
- runtime 依赖白名单：`@astrojs/starlight`、`astro`、`katex`、`rehype-katex`、`remark-math`、`mermaid`、`remark-directive`、`hast-util-from-html`、`hast-util-to-html`，加两个 Expressive Code 插件。`.mdx` 由 Starlight 自带的 `@astrojs/mdx` 提供，不单独声明。
- 新增依赖需在提交说明里写清用途与替代方案。构建增强的依赖（`satori`、`sharp`、`@resvg/resvg-js`、`svgo`）声明为 optional peer，未安装时跳过对应步骤。
- 包管理与锁文件：Bun 单轨（`bun.lock`），Node `>=22`；发布用 `npm publish`，不读锁文件。
- 第三方资产：字体 OFL-1.1 / IPA 1.0（新致宋）、图标 ISC / MIT、Starlight vendor 组件 MIT，逐项登记 `THIRD-PARTY-LICENSES.md`；字体子集化需注明修改。

## 7. 构建与验证门（强约束）

每次改动源码后依次执行，全绿才算完成：

1. `bun install` — 依赖一致。
2. `bunx astro build` — 演示站构建通过。
3. `bunx astro check` — 类型检查通过。
4. `bun run lint` / `bun run format:check` — ESLint 与 Prettier 通过。
5. `bun run check:docs` — 双语配对、中文排版、答案泄漏三条全过。

改了文档（`.md` / `.i18n.yaml`）时，至少执行第 5 项；配对哈希过期时先跑 `bun run i18n:write` 再复核。

## 8. 文档协作（强约束）

- 每篇文档三件套：`foo.md`（中文，默认）+ `foo.en.md`（英文）+ `foo.i18n.yaml`（一致性记录）。
- `.i18n.yaml` 只由 `bun run i18n:write` 生成，禁止手改。
- 两语言必须同义、同结构：分节数、标题层级、代码围栏数量一致；两边都要有语言切换链接。
- `AGENTS.md`、`docs/AGENTS.md`、`CONTRIBUTING.md`、`THIRD-PARTY-LICENSES.md` 以及 `.github/`、`.changeset/`、`packages/` 下的单语文件不参与配对。
- 新增分区或文件时，先看 [`docs/i18n/README.md`](docs/i18n/README.md) 的收录范围。

## 9. 禁止事项

- 不提交 `node_modules/`、`dist/`、`.astro/`、`temp/`。
- 不把 BrushUp 的文章、图片、真题、截图、密钥、图床配置带进本仓库。
- 不引入 AstroPaper 的组件、路由或 content collection 约定。
- 不并存两套实现（例如同时保留旧组件与主题化组件）；迁移必须一次切干净。
- 不把站点专属依赖留在包清单里：`@modelcontextprotocol/server`、`dayjs`、`slugify`、`lodash.kebabcase` 属 BrushUp 业务，迁移时删除；`satori` / `sharp` / `@resvg/resvg-js` / `svgo` 只服务构建增强，声明为 optional peer。
