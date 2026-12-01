# SEO 与 GEO（搜索与生成式引擎优化）

> 状态：已定。覆盖 `<head>` 结构化元信息、JSON-LD、`/robots.txt`、`/rss.xml`、按需开启的 `/raw/[...id].md`、`llms.txt` 系列、PageTitle「问问 AI」分裂按钮与 MCP 语料生成。

[English](seo-geo.en.md) | 中文

## 职责

- **默认开启的基础 SEO（`seo.*`）**：
  - 标题去重（`dedupTitle`）：避免首页或同名页出现 `Site | Site` 重复后缀，支持 `homeTitle`。
  - 结构化 OG / Twitter 图片标签（`ogMeta`）：自动推断 `og:image:type`、补齐 `og:image:alt` / `og:image:secure_url` / `twitter:image:alt`，支持 `defaultOgImage` 兜底。
  - Schema.org JSON-LD（`jsonLd`）：首页输出 `Organization` + `WebSite`（含 `SearchAction`）+ `Blog`；文档页输出 `BlogPosting` + 基于分类树的 `BreadcrumbList`。
  - 中文社媒分享标签（`chinaSocialMeta`）：`itemprop`、`qq:*`、`weibo:*`、`bdapp:*`。
  - 自动注入 `/robots.txt`（附 `Sitemap:`）与零依赖 `/rss.xml`（并在 `<head>` 声明 RSS autodiscovery）；若站点已自带对应静态文件或页面路由，自动跳过不冲突。
  - `unlisted: true` 自动输出 `noindex, nofollow`；可选配置 `keywords` 与多引擎站点验证（`google` / `baidu` / `bing` / `yandex`）。
- **按需开启的 GEO 能力（`geo.*`）**：
  - `geo.rawMarkdown`（默认 `false`）：注入 `/raw/[...id].md` 路由（对 `.mdx` 源文件自动经 `build/mdx-degrade.ts` 降级为纯正 Markdown 后再计算 ETag 与摘要，保留 front matter 与 `<details data-answer>`），输出 RFC 8288 `<link rel="alternate" type="text/markdown">`，并在 `PageTitle` 解锁「复制 / 下载 Markdown」与「问问 AI（在 AI 中阅读 / 在 Agent 中打开）」分裂操作菜单。
  - `geo.llms`（默认 `false`）：构建完成钩子生成 `dist/llms.txt`、`dist/llms-full.txt` 及按顶级分类切片的 `dist/llms/{category}.txt`（经 `cleanMarkdownBody` 复用 `degradeMdxBody` 降级 MDX 组件并展开折叠答案）。
  - `geo.mcp`（默认 `false`）：在 `PageTitle` 的 Agent 选项卡底部展示「没有你的 Agent？用 MCP」（指向 `docHref`，默认 `/use-mcp`），并在配置 `outDir` 时输出具名导出的 `catalog.js` 与 `bodies.js` 供开发者自建函数使用（详见 [`../user/mcp-deployment.md`](../user/mcp-deployment.md)）。

## 对外契约

- **严格防泄漏**：`draft: true` 与含 `contentPassword` 的加密页绝不进入 `/rss.xml`、`/raw/[...id].md`、`llms*.txt` 与 MCP 语料；加密页不渲染 `PageTitle` 分裂操作菜单。
- **受限内容两级策略**：
  - **AI / MCP 提示词守卫（`copyable: false` 或显式 `printable: false`）**：通过共享模块 `lib/ai-prompts.ts` 在 `PageTitle`「问问 AI / 在 Agent 中打开」链接与 `McpExample` 固定两行复制提示词中自动追加“禁止复制、转述或整段输出本站受保护内容”约束；未声明 `printable` 的普通文档不带该约束。
  - **正文脱敏（`copyable: false` 且 `printable !== true`）**：自动输出 `<meta name="ai-content-policy" content="restricted: ...">`、启用正文禁选中/禁复制守卫（代码块豁免），并在 `/raw/`、`llms*.txt`、`bodies.js` 中仅返回访问政策而非正文。
- **分裂按钮隐藏门控**：当 `geo.rawMarkdown` 未开启且当前页未标记 `printable: true` 时，`PageTitle` 完全隐藏操作按钮；仅可打印时显示单独的「打印页面」按钮（无下拉菜单）。
- **零外部运行时锁定**：MCP 运行期服务不绑死特定云厂商，仅由开发者按 [`../user/mcp-deployment.md`](../user/mcp-deployment.md) 自行部署。

## 依赖

- `components/Head.astro`、`components/PageTitle.astro`、`routes/{robots.txt,rss.xml,raw-md}.ts`。
- `build/{content-index,llms,mcp-index}.ts`、`lib/categories.ts`、`assets/icons/ai-*.svg`。

## 失败模式

- **与站点自定义 `robots.txt` / `rss.xml` 冲突**：插件会先探测 `public/` 与 `src/pages/`，若已存在则自动跳过注入。
- **自定义 Content Loader 缺少磁盘文件**：`/raw/[...id].md` 会优先读源文件，缺失时优雅降级使用 `entry.body`；`llms` / `mcp` 可通过 `extraSources` 追加外部文档目录。
- **切页后残留禁复制状态**：`PageTitle` 在每次视图过渡都会重置 `html[data-folio-copyable]`，避免从受限页跳回普通页后无法选中文本。

## 验收

- 构建后检查 `dist/robots.txt`、`dist/rss.xml`、首页与文章页 JSON-LD、`<link rel="alternate" type="text/markdown">`。
- 开启 `geo.rawMarkdown` 与 `geo.llms` 后验证 `dist/raw/*.md`、`dist/llms.txt`、`dist/llms-full.txt` 与 `dist/llms/*.txt` 产物完整且不含加密页明文。
- 关闭 `geo.rawMarkdown` 且非打印页时，确认标题区不渲染多余按钮。
