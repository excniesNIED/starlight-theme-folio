# SEO 与 GEO（搜索与生成式引擎优化）

> 状态：已定。覆盖 `<head>` 结构化元信息、JSON-LD、`/robots.txt`、`/rss.xml`、按需开启的 `/raw/[...id].md`、`llms.txt` 系列、PageTitle「问问 AI」分裂按钮与 MCP 语料生成（含可选 SSR `/mcp` 端点）。

[English](seo-geo.en.md) | 中文

## 职责

- **默认开启的基础 SEO（`seo.*`）**：
  - 标题去重（`dedupTitle`）：避免首页或同名页出现 `Site | Site` 重复后缀，支持 `homeTitle`。
  - 文档标题模板（`titleTemplate`，默认 `undefined`）与聚合页富 SEO 元信息（`aggregateDescriptions`，默认 `true`），详见 [标题模板与聚合页元信息](#标题模板与聚合页元信息)。
  - 结构化 OG / Twitter 图片标签（`ogMeta`）：自动推断 `og:image:type`、补齐 `og:image:alt` / `og:image:secure_url` / `twitter:image:alt`，支持 `defaultOgImage` 兜底。
  - Schema.org JSON-LD（`jsonLd`）：首页输出 `Organization` + `WebSite`（含 `SearchAction`）+ `Blog`；文档页输出 `BlogPosting` + 基于分类树的 `BreadcrumbList`。
  - 中文社媒分享标签（`chinaSocialMeta`）：`itemprop`、`qq:*`、`weibo:*`、`bdapp:*`。
  - 自动注入 `/robots.txt`（附 `Sitemap:`；开启 `perf.sidebarLazy` 时附 `Disallow: <base>/sidebar-data.json`）与零依赖 `/rss.xml`（并在 `<head>` 声明 RSS autodiscovery）；若站点已自带对应静态文件或页面路由，自动跳过不冲突。
  - `unlisted: true` 自动输出 `noindex, nofollow`；可选配置 `keywords` 与多引擎站点验证（`google` / `baidu` / `bing` / `yandex`）。
- **按需开启的 GEO 能力（`geo.*`）**：
  - `geo.rawMarkdown`（默认 `false`）：注入 `/raw/[...id].md` 路由（对 `.mdx` 源文件自动经 `build/mdx-degrade.ts` 降级为纯正 Markdown 后再计算 ETag 与摘要，保留 front matter 且 `unwrapDetails: false` 保留 `<details data-answer>` 折叠结构），输出 RFC 8288 `<link rel="alternate" type="text/markdown">`，并在 `PageTitle` 解锁「复制 / 下载 Markdown」与「问问 AI（在 AI 中阅读 / 在 Agent 中打开）」分裂操作菜单。当 `geo.mcp.serve: true` 且 SSR 路由成功注入时自动开启（`logger.info` 提示）。
  - `geo.llms`（默认 `false`）：构建完成钩子生成 `dist/llms.txt`、可选的 `dist/llms-full.txt` 及按分类切片的 `dist/llms/{category}.txt`（经 `cleanMarkdownBody` 复用 `degradeMdxBody` 降级 MDX 组件并展开折叠答案），支持 `maxSliceBytes` 递归切片与 `full` 开关（见 [llms.txt 切片与导出控制](#llms-txt-切片与导出控制)）。
  - `geo.mcp`（默认 `false`）：在 `PageTitle` 的 Agent 选项卡底部展示「没有你的 Agent？用 MCP」（指向 `docHref`，默认 `/use-mcp`），并在配置 `outDir` 时输出具名导出的 `catalog.js` 与 `bodies.js`（支持 `maxBodyChunkBytes` 分块）供开发者自建函数使用；另可通过 `serve: true` 注入内置 SSR `/mcp` Streamable HTTP 端点（见下文）。

## 标题模板与聚合页元信息

- **`seo.titleTemplate`**：作用于 `Head.astro` 的文档 `<title>` 字符串模板，支持 4 个占位符：
  - `{title}`：当前页面标题（与页面 `<h1>` 文本来源一致）；
  - `{category}`：当前页最近一级分类的本地化名称（通过 `resolveCategoryChainFromId` 解析分类链后取末级节点，并用 `resolveCategoryName` 按当前语言解析）；
  - `{rootCategory}`：分类链顶级分类的本地化名称；
  - `{site}`：按当前语言解析后的站点标题。

  当模板包含 `{category}` 而当前页没有匹配的分类链（或非文档页、未启用 `categories`）时，Folio **不使用模板**，保留默认标题（含 `dedupTitle` 去重结果），避免渲染出残缺的分隔符。替换结果非空时，`Head.astro` 通过既有 `dedupTitle` 过滤逻辑在 `filteredHead` 中剔除原始 `<title>` 后仅输出一个新 `<title>`，**不会改动 `og:title`**，也不会改动页面可见的 `<h1>`。该模板主要面向文档页（非文档路由不会计算分类链）。
- **`seo.aggregateDescriptions`（默认 `true`）**：在分类页（`categories-index.astro` / `categories-branch.astro`）、标签索引 `/tags`、标签详情 `/tags/[tag]` 与归档页 `/archives` 上输出更丰富的 SEO `<title>` 与 `description` 元信息，而页面可见 `<h1>` 保持干净简洁（仍用原有短标题文案）。构建器位于 `lib/seo-meta.ts`：
  - `buildCategorySeoMeta`：使用 `folio.seo.categoryTitle`（默认 `"{name} ({count})"`）与 `folio.seo.categoryDescription`（默认 `"Covers {names} and related notes."`）词条模板，`{names}` 取最多 5 个子分类名，无子分类时回退取最多 3 篇示例文章标题，连接符按语言区分（中文 `、`、其他 `, `）；
  - `buildTagIndexSeoMeta`：标题取 `folio.tags.title`，描述取 `folio.seo.tagIndexDescription`（默认 `"{count} tags covering {names}."`），`{names}` 取前 6 个标签名；
  - `buildTagDetailSeoMeta`：使用 `folio.tags.detailTitle`（默认 `"Tag: {tag}"`）与 `folio.tags.detailDescription`（默认 `'"{count} pages tagged {tag}"'` 语义模板）替换 `{tag}` 与 `{count}`；
  - `buildArchivesSeoMeta`：标题取 `folio.archives.title`，描述取 `folio.archives.description`（默认 `"All {count} pages organized chronologically."`）并替换 `{count}`。

  设为 `false` 时聚合路由回退使用各自基础标题与 `description` 行为。`lib/seo-meta.ts` 还导出 `formatSeoTitleTemplate`（清理空分类占位留下的空括号与重复分隔符，为空时回退 `title`）供需要自行格式化标题的场景调用。

## llms.txt 切片与导出控制

`geo.llms` 为对象时可配置 `FolioLlmsOptions`（其余既有字段如 `siteName`、`tagline`、`summary`、`whenToUse`、`notFor`、`navLinks`、`recentLimit` 默认 `15`、`contentPrefix`、`extraSources` 保持不变）：

| `llms` 键 | 类型 | 默认值 | 行为 |
| --- | --- | --- | --- |
| `maxSliceBytes` | `number` | `0` | 单个分类切片 `.txt` 的最大字节预算。`0` 表示不限大小，保持既有按顶级分类一片的非递归导出；`> 0`（解析时向下取整并钳制为非负）时超预算且有子分类的切片由 `planLlmsSlices` 递归拆分为互不重叠的子树分片 |
| `full` | `boolean` | `true` | 是否同时输出 `llms-full.txt`；设为 `false` 时不输出并用 `fs.rmSync(..., { force: true })` 删除残留的旧 `llms-full.txt` |

- **递归分片细节**：`maxSliceBytes > 0` 时，未超预算的切片输出 `<slug>.txt`（一级分类）或 `<fullPath>.txt`（更深层分类）；超预算且存在子分类时，被拆分的父分类本身仅作为 `llms.txt` 中的纯文本分组标题（不占文件），父分类直属文章单独写入 `<fullPath>.txt`，各子分类递归处理，因此每篇文章在分片文件中恰好出现一次。拆分最大深度受 `MAX_SLICE_DEPTH`（`32`）限制；若无子分类可拆或已达深度上限而仍超预算，仍输出单片并通过 `warn` 回调记录超预算告警。`llms/` 目录下不再属于当前计划的陈旧 `.txt` 分片会被自动清理（只删 `.txt`，不动其他文件并剪除空目录）。
- **`full: false` 下的 `llms.txt`**：「Full Exports」一节不再出现 `[llms-full.txt]` 链接，改为提示完整内容已拆分到下列各分类分片（若有分片）或链回 `llms.txt` 索引，随后按层级缩进列出所有分片链接与文档数。

## MCP 静态语料分块与 URL 广播规则

当 `geo.mcp` 已开启且配置了 `geo.mcp.outDir` 时，`astro:build:done` 调用 `generateMcpIndexFiles` 输出 `catalog.js` 与 `bodies.js`：

- **`maxBodyChunkBytes`**（`number`，默认 `0`，解析时向下取整并钳制为非负）：控制 `bodies` 序列化体积上限。默认 `0` 时输出单个 `bodies.js`，内容为 `export const bodies = { ... };`。当 `> 0` 时，`buildMcpBodiesFiles` 按字节预算把条目打包为若干 `bodies-N.js`（`bodies-1.js`、`bodies-2.js` 等），每个分片都导出 `export const bodies = { ... }`；同时生成聚合入口 `bodies.js`，通过静态 `import { bodies as b1 } from "./bodies-1.js"` 形式导入并以 `export const bodies = Object.assign({}, b1, b2, ...);` 合并导出。因此消费方原有的 `import { bodies } from "./bodies.js"` 契约完全不变。
- **陈旧分片清理与超限告警**：`generateMcpIndexFiles` 在每次写入前调用 `cleanStaleBodyChunks` 清除 `outDir` 下所有匹配 `/^bodies-.*\.js$/` 的旧文件——无论当前是单文件模式还是分块模式，切换模式或减小分块数后都不会残留旧 `bodies-*.js`。若某单篇正文序列化后自身字节数已超过 `maxBodyChunkBytes`，该条目独占一个 `bodies-N.js` 分片并通过 `logger.warn` 打印告警（含 `docId`、实际字节数与上限），绝不截断正文。
- **`llms.txt` 的 MCP 连接 URL 广播规则**：`generateLlmsFiles` 只有在拿到有效 MCP 连接地址时才在 `llms.txt` 中写入「MCP-compatible agents can connect to …」说明（并附带只读工具列表与 `docHref` 连接指南链接）。地址来源按优先级为：
  1. 显式配置的 `geo.mcp.endpoint`（非空字符串）；
  2. 第 6 个可选参数 `mcpServedUrl`——由 `index.ts` 在 `geo.mcp.serve` 已实际注入 SSR `/mcp` 路由（`mcpServeEnabled === true` 且 `geo.mcp` 为真）时传入 `${siteOrigin}${siteBasePath}/mcp`。

  若两者皆无，即使 `geo.mcp` 配置了 `outDir` 并生成了静态 `catalog.js` / `bodies.js` 语料文件，`llms.txt` 也**不会**再错误宣称存在可直连的 `/mcp` 端点。

## SSR `/mcp` 端点部署模型与安全契约

`geo.mcp.serve`（`boolean`，默认 `false`）提供主题内置的只读 MCP Streamable HTTP 服务，免去自建函数胶水层：

### 启用条件与配置示例

- 注入条件（`index.ts` 的 `astro:config:setup`）：`options.geo.mcp && options.geo.mcp.serve` 且 `config.output === "server"` 或 `Boolean(config.adapter)`。不满足时 `logger.warn` 并跳过 `/mcp` 路由注入，`geo.rawMarkdown` 也不会因此被自动改写。
- 注入成功时：主题自动把 `options.geo.rawMarkdown` 置为 `true`（输出 `logger.info` 说明 `get_post` 依赖 `/raw`），对 `src/pages/` 下的 `mcp` 做路由冲突断言，并注入 `pattern: "/mcp"`（`entrypoint: routes/mcp.ts`）。在 `astro:build:done` 中该 URL 也会作为 `mcpServedUrl` 传给 `generateLlmsFiles` 用于 `llms.txt` 广播（若同时配置了 `geo.llms`）。
- 宿主 `astro.config.mjs` 配置片段（需要安装适配器，例如 Node 适配器 `@astrojs/node` 或 Cloudflare 适配器 `@astrojs/cloudflare`）：

```js
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  output: "server",
  adapter: node({ mode: "standalone" }),
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          categories: {
            tree: [{ name: "Guides", path: "guides" }],
          },
          geo: {
            rawMarkdown: true,
            llms: true,
            mcp: { serve: true },
          },
        }),
      ],
    }),
  ],
});
```

### 部署形态与运行时依赖

- **预渲染与路由自守**：`routes/mcp.ts` 顶部声明 `export const prerender = false`，因此即使宿主整体偏静态但配置了适配器（Astro `hybrid` 场景下 `config.adapter` 存在），`/mcp` 也以 SSR 函数形式运行。路由处理器自身还会检查虚拟配置中的 `geo.mcp` 与 `serve` 标志：若被关闭直接返回纯文本 `404 Not Found`（即便路由文件被手动挂载）。导出 `GET`、`POST`、`OPTIONS`、`DELETE` 四个方法处理器。
- **可选 peer 动态加载**：`routes/mcp.ts` 首次收到请求时才通过缓存 Promise 的 `loadMcpServerModule()` 动态 `import("../build/mcp-server.js")`，而 `build/mcp-server.ts` 静态导入 `@modelcontextprotocol/server`（peer 版本 `^2.4.0`，Apache-2.0，在 `peerDependenciesMeta` 中标记为 `optional: true`）与 `zod/v4`（`zod` 已由 Astro 依赖链提供，无需额外强制安装；自建精简部署环境仍需确保可解析）。动态加载失败时返回 HTTP `503` JSON：`{ "error": "mcp_unavailable", "message": "... @modelcontextprotocol/server ..." }` 及 `Access-Control-Allow-Origin: *`，提示安装该 peer 与 `zod`；失败的 Promise 不会永久缓存，下次请求会重试。
- **目录编目来源**：`mapDocsToCatalog` 读取 `getCollection("docs")` 并过滤 `draft === true`、`unlisted === true`、`template === "splash"`、`contentPassword` 非空字符串、定时发布未来文章（`pubDatetime` 晚于当前时间 15 分钟宽限期，与 `SCHEDULED_MARGIN_MS` 一致）以及不匹配 `geo.mcp.contentPrefix` 的文档（若配置了 `contentPrefix`）。条目的 `docId` 与 `/raw/[...id].md` 的 `docId` 对齐，`category` 通过 `resolveCategoryFromId` 结合分类树计算（无分类树时回退首段目录或 `"others"`）。目录 Promise 在生产环境缓存（`import.meta.env.DEV` 下每次请求重新映射，方便开发调试）。

### 正文获取、受限保护与 Cloudflare 行为

- **正文来源与请求方式**：`get_post` 的正文通过 `getBody(docId)` 获取，优先在进程内直读源文件，未命中再请求 `<base>/raw/<encodeURIComponent 分段后的 docId>.md`（`<base>` 来自 `normalizeBaseUrl(import.meta.env.BASE_URL)`）。
  - **进程内直读优先**：`getBody` 先在目录映射的 `rawPropsByDocId`（排除受限项）中查找该 `docId`，命中后调用 `raw-md.ts` 导出的 `loadRawMarkdownText` 直接读取源文件并对 `.mdx` 执行 `degradeMdxDocument`，全程无 HTTP 回环。
  - **静态 `/raw` 回退通道**：`routes/raw-md.ts` 已声明 `export const prerender = true`（静态与 SSR 构建均预渲染 `/raw/*.md`）。回退加载器 `loadAsset` 优先调用 Cloudflare `context.locals.runtime.env.ASSETS.fetch`（绑定抛错时回退 HTTP），否则用同源 `fetch`（非 2xx 且请求源与 `context.site.origin` 不同时重试一次），仍失败返回 `null`。
- **清洗与折叠保留**：`get_post` 拿到 `/raw` 文本后调用 `stripFrontMatter` 去掉文件开头的 YAML front matter，并保留 `<details data-answer>` 折叠块原结构（`raw-md.ts` 对 `.mdx` 使用 `degradeMdxDocument(..., { unwrapDetails: false })`），正文前附上标题、URL、分类与日期头部。注意 `get_llms_index` 读取的 `/llms.txt` 也走同一 `loadAsset` 通道（因此 `geo.mcp.serve` 搭配 `geo.llms: true` 体验最完整；未生成 `llms.txt` 时该工具返回不可用提示错误）。
- **受限内容前置拦截**：目录映射时用 `isBodyRestricted(doc.data)`（即 `copyable: false` 且 `printable` 非 `true`）标记 `restricted`。在 `get_post` 中**先检查 `post.restricted`、再决定是否调用 `getBody`**：受限文章直接返回受限政策提示（优先 `geo.restrictedPolicy`，否则内置默认政策文案）且绝不发起正文请求。`search_posts` 仅基于元数据打分，从不读取正文，受限条目摘要也替换为受限提示。
- **其他防泄漏门控**：`draft`、`unlisted`、`splash`、密码加密与未到发布时间文章已在目录层剔除；这与 `/raw/`、RSS、`llms*.txt` 的防泄漏边界一致。

### 四个只读 MCP 工具与参数契约

`build/mcp-server.ts` 通过 `server.registerTool` 注册恰好四个工具，全部声明 `annotations: { readOnlyHint: true, idempotentHint: true }`：

| 工具名 | 参数（Zod schema） | 行为与返回 |
| --- | --- | --- |
| `search_posts` | `query`（`string`，至少 1 字符，空格分词后全部词必须命中）、`category`（可选 `string`，限定该 `fullPath` 及其子分类）、`limit`（可选整数 `1`–`30`，默认 `10`） | 仅对标题、描述、标签做小写包含打分（标题每词 `+8`、描述 `+3`、标签 `+2`），按分数降序、日期降序排序；返回文本列表及结构化 `{ total, results: [{ docId, title, url, category, date, snippet, restricted }] }`，绝不读取正文 |
| `get_post` | `id`（`string`，至少 1 字符，支持 `docId`、站点 URL 路径或 slug / 文件名） | 按 `docId`、URL 路径名、`slug`（或末段文件名）、路径后缀顺序查找；未找到返回 `isError` 提示；受限文章仅返回政策提示，否则拉取 `/raw` 正文、剥离 front matter 后返回 |
| `list_categories` | `category`（可选 `string`，限定该 `fullPath` 及子分类） | 返回分类树层级、每类文章数（`count`）与直属文章列表（`docId`、`title`、`url`）的文本树与结构化 `{ categories: [...] }`；传入不存在的分类时返回错误并列出可用顶级分类 |
| `get_llms_index` | 无参数 | 返回站点 `llms.txt` 内容（优先 `deps.llmsIndexText`，否则经 `getLlmsIndex()` 拉取 `/llms.txt`），末尾附加分类全文分片导出位置说明；`llms.txt` 不可用时返回 `isError` |

### Streamable HTTP、CORS 与安全边界

- **传输协议**：`handleFolioMcpRequest` 调用 `createMcpHandler(() => createServer(deps.getBody, deps), { legacy: "stateless", onerror })` 处理请求，同时支持新版 Streamable HTTP 客户端与回退到无状态（`legacy: "stateless"`）的 2025 代客户端，无需服务端会话存储，适合多实例 serverless / Workers 部署。对 JSON `POST` 请求，`normalizeRequest` 会把请求体读入字节后重建原生 Web `Request`（删除旧 `content-length`），规避部分运行时 `Request.prototype.clone()` 或流读取异常。
- **CORS 与预检**：所有响应统一附带 CORS 头——`Access-Control-Allow-Origin: *`、`Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS`、`Access-Control-Max-Age: 86400`、暴露 `Mcp-Session-Id`，允许头覆盖 `Content-Type`、`Accept`、`Authorization`、`Last-Event-ID`、`Mcp-Session-Id`、`MCP-Protocol-Version` 等 MCP 所需头。`OPTIONS` 预检直接返回 `204` 空响应与上述 CORS 头。未捕获异常返回 HTTP `500` 的 JSON-RPC 2.0 错误包（`code: -32603`，`id: null`）并带 CORS 头。
- **公开只读安全模型**：内置 `/mcp` 面向公开文档语料设计，默认开放 `Access-Control-Allow-Origin: *` 且**不内置身份认证**。请勿将其直接暴露给包含未发布内部资料的内容库而不加网关保护；防泄漏边界完全依赖目录层排除（`draft`、`unlisted`、`splash`、`contentPassword`、未来定时发布、`contentPrefix` 外）与 `restricted` 正文拦截。如需私有访问控制，请在 CDN / 反向代理层对 `/mcp` 加访问规则（注意浏览器跨域 MCP 客户端的预检策略），或通过宿主包装路由。

## 对外契约

- **严格防泄漏**：`draft: true` 与含 `contentPassword` 的加密页绝不进入 `/rss.xml`、`/raw/[...id].md`、`llms*.txt` 与 MCP 语料（静态与 SSR `/mcp` 皆同）；加密页不渲染 `PageTitle` 分裂操作菜单。SSR `/mcp` 目录还额外排除 `unlisted` 与 `template: "splash"` 条目。
- **受限内容两级策略**：
  - **AI / MCP 提示词守卫（`copyable: false` 或显式 `printable: false`）**：通过共享模块 `lib/ai-prompts.ts` 在 `PageTitle`「问问 AI / 在 Agent 中打开」链接与 `McpExample` 固定两行复制提示词中自动追加“禁止复制、转述或整段输出本站受保护内容”约束；未声明 `printable` 的普通文档不带该约束。
  - **正文脱敏（`copyable: false` 且 `printable !== true`）**：自动输出 `<meta name="ai-content-policy" content="restricted: ...">`、启用正文禁选中/禁复制守卫（代码块豁免），并在 `/raw/`、`llms*.txt`、`bodies.js` 与 SSR `get_post` 中仅返回访问政策而非正文。
- **分裂按钮隐藏门控**：当 `geo.rawMarkdown` 未开启且当前页未标记 `printable: true` 时，`PageTitle` 完全隐藏操作按钮；仅可打印时显示单独的「打印页面」按钮（无下拉菜单）。
- **无强制云厂商锁定**：MCP 运行期有两种可选路径——自建函数消费静态 `catalog.js` / `bodies*.js`（见 [`../user/mcp-deployment.md`](../user/mcp-deployment.md)），或使用 Folio 内置 SSR `/mcp`（运行在任何 Astro SSR 适配器上，并针对 Cloudflare `ASSETS` 做了直连优化）。

## 依赖

- `components/Head.astro`、`components/PageTitle.astro`、`routes/{robots.txt,rss.xml,raw-md,mcp}.ts`。
- `build/{content-index,llms,mcp-index,mcp-server}.ts`、`lib/{seo-meta,categories,ai-prompts}.ts`、`assets/icons/ai-*.svg`。
- 可选 peer：`@modelcontextprotocol/server`（`^2.4.0`，仅 `geo.mcp.serve` 或复用 `build/mcp-server.ts` 时需要）；`zod`（来自 Astro 依赖树，使用 `zod/v4` 入口）。

## 失败模式

- **与站点自定义 `robots.txt` / `rss.xml` 冲突**：插件会先探测 `public/` 与 `src/pages/`，若已存在则自动跳过注入；`/mcp` 冲突则直接报错提示。
- **纯静态站开启 `geo.mcp.serve`**：`config.output !== "server"` 且无 `config.adapter` 时仅告警跳过注入，`llms.txt` 不会广播 `/mcp` 地址。
- **SSR `/mcp` 缺少 peer 或 `/raw` / `llms.txt` 拉取失败**：缺 peer 返回 `503` 安装提示；`/raw` 拉取不到返回工具错误（`isError`），不会回退泄漏其他来源正文；`llms.txt` 缺失时 `get_llms_index` 返回不可用错误。
- **自定义 Content Loader 缺少磁盘文件**：`/raw/[...id].md` 会优先读源文件，缺失时优雅降级使用 `entry.body`；静态 `llms` / `mcp` 可通过 `extraSources` 追加外部文档目录。
- **切页后残留禁复制状态**：`PageTitle` 在每次视图过渡都会重置 `html[data-folio-copyable]`，避免从受限页跳回普通页后无法选中文本。

## 验收

- 构建后检查 `dist/robots.txt`（开启 `sidebarLazy` 时含 `Disallow` 规则）、`dist/rss.xml`、首页与文章页 JSON-LD、`<link rel="alternate" type="text/markdown">`，验证设置 `seo.titleTemplate` 后页面仅有一个 `<title>` 且 `og:title` 与 `<h1>` 未变，聚合页 `<title>` / `description` 变丰富而 `<h1>` 不变。
- 开启 `geo.rawMarkdown` 与 `geo.llms` 后验证 `dist/raw/*.md`、`dist/llms.txt`、按 `full` 开关决定存在或删除的 `dist/llms-full.txt` 与 `dist/llms/*.txt` 产物完整且不含加密页明文；设置 `maxSliceBytes` 后确认超大顶级分类被拆为不重叠子分片且无旧分片残留。
- 开启 `geo.mcp.outDir` 与 `maxBodyChunkBytes` 后确认 `bodies.js` 静态聚合导入 `bodies-N.js` 且两种模式切换无残留分片；`llms.txt` 仅在配置 `geo.mcp.endpoint` 或实际启用 `mcp.serve` SSR 时包含 `/mcp` 连接地址。
- SSR 站点开启 `geo.mcp.serve` 后，请求 `/mcp` 初始化握手与 `tools/list` 应返回四个只读工具；缺 `@modelcontextprotocol/server` 时返回 `503` JSON；纯静态站开启该开关应告警且不注入路由；受限页调用 `get_post` 只返回政策文本。
- 关闭 `geo.rawMarkdown` 且非打印页时，确认标题区不渲染多余按钮。
