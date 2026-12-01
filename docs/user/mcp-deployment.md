# MCP 自建部署与接入指南

> 面向希望为静态 Starlight Folio 站点提供 `/mcp` 远程端点的开发者。

[English](mcp-deployment.en.md) | 中文

## 为什么主题包不内置运行期 MCP 服务

`starlight-theme-folio` 面向纯静态构建的 Starlight 文档站，而 Model Context Protocol（MCP）的 Streamable HTTP 端点依赖服务端函数或常驻 HTTP 容器，且不同托管平台的函数目录、入口签名、路由重写和代理缓冲行为差异很大。

因此主题包遵循**静态与计算解耦**原则：

1. **构建期语料由主题生成**：开启 `geo.mcp` 并配置 `outDir` 后，构建自动生成具名导出的 `catalog.js`（分类树、元信息、`llms.txt`）与 `bodies.js`（干净正文 Markdown，已剔除草稿、加密页与受限页正文）。
2. **站点入口由主题衔接**：开启 `geo.rawMarkdown: true` 与 `geo.mcp` 后，文章标题右侧「问问 AI → 在 Agent 中打开」菜单会自动显示「没有你的 Agent？用 MCP」并指向 `geo.mcp.docHref`（默认 `/use-mcp`）。
3. **运行期函数由站点按目标平台部署**：下方给出通用核心工厂与 12 种常见托管平台的完整适配方案。

---

## 第一步：在站点配置中开启 MCP 语料与入口

```js
// astro.config.mjs
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default {
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          geo: {
            rawMarkdown: true,
            llms: true,
            mcp: {
              endpoint: "https://docs.example.com/mcp",
              docHref: "/use-mcp",
              // 输出供平台函数直接 static import 的 ESM 语料模块
              outDir: "functions/_data",
            },
          },
        }),
      ],
    }),
  ],
};
```

安装服务端依赖（仅需在部署 MCP 函数的项目或子包中安装）：

```bash
bun add @modelcontextprotocol/server zod
```

---

## 第二步：编写平台无关的 MCP 核心处理器

下面这份共享模块不依赖特定云厂商 API，只消费标准的 Web `Request` / `Response`，暴露 4 个只读工具（`search_posts`、`get_post`、`list_categories`、`get_llms_index`），同时兼容 2026 修订版与 2025-era 无状态客户端（Claude Code / Cursor / VS Code），并放开 CORS 供浏览器端客户端调用：

```js
// mcp-core.js
import { McpServer, createMcpHandler } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, Last-Event-ID, Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

export function createFolioMcpFetch({ catalog, bodies, serverName = "folio-docs", version = "1.0.0" }) {
  const byDocId = new Map(catalog.posts.map(p => [p.docId, p]));
  let lowerCache;
  const lowered = id => {
    if (!lowerCache) {
      lowerCache = new Map(Object.entries(bodies).map(([k, v]) => [k, v.toLowerCase()]));
    }
    return lowerCache.get(id) ?? "";
  };

  const textResult = (text, structuredContent) => ({
    content: [{ type: "text", text }],
    ...(structuredContent ? { structuredContent } : {}),
  });
  const toolError = text => ({ content: [{ type: "text", text }], isError: true });

  const createServer = () => {
    const server = new McpServer(
      { name: serverName, version },
      {
        instructions: [
          `${catalog.site.name} read-only documentation MCP endpoint.`,
          catalog.restrictedNotice,
        ]
          .filter(Boolean)
          .join("\n"),
      }
    );

    server.registerTool(
      "search_posts",
      {
        title: "Search documents",
        description: "Search title, description, tags, and body (space-separated AND keywords).",
        inputSchema: z.object({
          query: z.string().min(1),
          category: z.string().optional(),
          limit: z.number().int().min(1).max(30).optional(),
        }),
        annotations: { readOnlyHint: true, idempotentHint: true },
      },
      async ({ query, category, limit }) => {
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
        const scoped = category
          ? catalog.posts.filter(p => p.cata === category || p.cata.startsWith(`${category}/`))
          : catalog.posts;
        const hits = [];
        for (const post of scoped) {
          const t = post.title.toLowerCase();
          const d = post.description.toLowerCase();
          const tags = post.tags.join(" ").toLowerCase();
          const body = lowered(post.docId);
          let score = 0;
          let ok = true;
          for (const term of terms) {
            const mT = t.includes(term);
            const mD = d.includes(term);
            const mG = tags.includes(term);
            const mB = body.includes(term);
            if (!(mT || mD || mG || mB)) {
              ok = false;
              break;
            }
            score += (mT ? 8 : 0) + (mD ? 3 : 0) + (mG ? 2 : 0) + (mB ? 1 : 0);
          }
          if (ok) hits.push({ post, score });
        }
        hits.sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
        const results = hits.slice(0, limit ?? 10).map(({ post }) => ({
          docId: post.docId,
          title: post.title,
          url: post.url,
          category: post.cata,
          date: post.date,
          restricted: Boolean(post.restricted),
        }));
        if (!results.length) return toolError(`No documents matched "${query}".`);
        const summary = results.map((r, i) => `${i + 1}. ${r.title} (${r.url})`).join("\n");
        return textResult(summary, { total: hits.length, results });
      }
    );

    server.registerTool(
      "get_post",
      {
        title: "Read document Markdown",
        description: "Fetch raw Markdown by docId, pathname, or slug.",
        inputSchema: z.object({ id: z.string().min(1) }),
        annotations: { readOnlyHint: true, idempotentHint: true },
      },
      async ({ id }) => {
        const key = id.trim().replace(/^https?:\/\/[^/]+/, "").replace(/^\/+|\/+$/g, "");
        const post =
          byDocId.get(key) ??
          catalog.posts.find(p => p.slug === key || p.url.endsWith(`/${key}/`));
        if (!post) return toolError(`Document "${id}" not found.`);
        if (post.restricted) {
          return textResult(`# ${post.title}\n\n${catalog.restrictedNotice}`);
        }
        const raw = bodies[post.docId];
        return raw
          ? textResult(`# ${post.title}\n\n- URL: ${post.url}\n\n---\n\n${raw}`)
          : toolError(`Body unavailable for "${post.docId}".`);
      }
    );

    server.registerTool(
      "list_categories",
      {
        title: "List categories",
        description: "List declared categories and document counts.",
        inputSchema: z.object({ category: z.string().optional() }),
        annotations: { readOnlyHint: true, idempotentHint: true },
      },
      async ({ category }) => {
        const nodes = category
          ? catalog.categories.filter(
              c => c.fullPath === category || c.fullPath.startsWith(`${category}/`)
            )
          : catalog.categories;
        const lines = nodes.map(n => `- ${n.name} (${n.fullPath}, ${n.count})`);
        return textResult(lines.join("\n") || "No categories configured.", { categories: nodes });
      }
    );

    server.registerTool(
      "get_llms_index",
      {
        title: "Get llms.txt index",
        description: "Return the full site llms.txt index.",
        annotations: { readOnlyHint: true, idempotentHint: true },
      },
      async () => textResult(catalog.llmsIndex || `${catalog.site.url}/llms.txt`)
    );

    return server;
  };

  const mcpHandler = createMcpHandler(createServer, { legacy: "stateless" });

  return async function handleMcpRequest(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const res = await mcpHandler.fetch(request);
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
    headers.set("X-Accel-Buffering", "no");
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  };
}
```

---

## 第三步：主流托管平台对比与适配

### 平台能力矩阵

| 平台 | 运行形态 | 同域挂载 `/mcp` | 典型免费/入门约束 | 关键注意事项 |
| --- | --- | --- | --- | --- |
| **Cloudflare**（Workers / Pages Functions） | V8 Edge Isolate | 原生（`functions/mcp.js` 或 Worker Assets） | 免费版单 Worker 包体积 3 MB（压缩后）、10 ms CPU | 语料较大时注意压缩体积；可用 `nodejs_compat` |
| **Vercel** | Serverless Functions（Node.js） | 原生（`api/mcp.js` + `vercel.json` 重写） | 函数执行时长与内存受套餐限制 | 静态导出站通过 `rewrites` 把 `/mcp` 指向 `/api/mcp` |
| **Netlify** | Netlify Functions（Node.js） | 原生（`export const config = { path: "/mcp" }`） | 函数超时 10 s–26 s（视套餐） | 用具名导出避免 `_data` 被识别为函数 |
| **Tencent Cloud EdgeOne** | Pages Cloud Functions（Node.js 20） | 原生（`cloud-functions/mcp.js`） | 免费版 100 万次/月、128 MB 包体积、120 s 超时 | 静态 `import` 语料模块；数据文件禁用 `export default` |
| **DigitalOcean App Platform** | 常驻 Node.js Web Service | 同应用多组件路由（Static + Service `/mcp`） | 无免费常驻函数层，按基础实例计费 | 以标准 Web Service 监听 `PORT`，非 Worker 任务 |
| **Render** | 常驻 Node.js Web Service | 静态站 Rewrite 规则转发或独立子域 | 免费 Web Service 闲置会休眠（冷启动约数十秒） | 避免休眠影响首次 Agent 握手，生产建议常驻实例 |
| **Fly.io** | Fly Machines 微虚拟机 | 同机反代静态与 `/mcp`，或独立子域 | 按秒计费，支持 `auto_stop_machines` | 原生支持长连接与流式响应，可按就近区域部署 |
| **Railway** | 常驻 Node.js 容器 | 单容器同时托管 `dist/` 与 `/mcp` 或独立域 | 按用量计费，无冷启动 | 监听 `process.env.PORT`，绑定 `0.0.0.0` |
| **AWS Amplify** | Amplify Gen 2 + Lambda Function URL / App Runner | Amplify 重写规则转发到 Function URL 或子域 | Lambda 免费额度 100 万次/月 | 必须在 Function URL 与代码响应头两侧同时配置 CORS |
| **Coolify**（开源自托管） | 自托管 Docker / Nixpacks（Traefik / Nginx） | 单容器托管或同域路由 `/mcp` | 仅受自有服务器资源限制 | 必须设置 `X-Accel-Buffering: no` 或关闭 Nginx `proxy_buffering` |
| **Dokku**（开源自托管） | 自托管 Git Push PaaS（Nginx） | 单应用同时托管静态与 `/mcp` | 仅受自有服务器资源限制 | 通过 `nginx.conf.sigil` 关闭 `proxy_buffering` 并拉长超时 |
| **GitHub Pages** | **仅纯静态托管** | **不支持原生函数**（需配合外部端点） | 无服务端计算能力 | 将 `/mcp` 托管到 Cloudflare Worker / Vercel / EdgeOne 等任意外部 HTTPS 端点并启用 CORS |

---

### 1. Cloudflare（Pages Functions / Workers）

适合中小规模语料（压缩后不超过 Worker 体积限制）。将 `geo.mcp.outDir` 设为 `"functions/_data"`，新增 `functions/mcp.js`：

```js
// functions/mcp.js
import { catalog } from "./_data/catalog.js";
import { bodies } from "./_data/bodies.js";
import { createFolioMcpFetch } from "../mcp-core.js";

const handleMcp = createFolioMcpFetch({ catalog, bodies });

export async function onRequest({ request }) {
  return handleMcp(request);
}
```

若使用独立 Cloudflare Worker（推荐用于配合 GitHub Pages 或自定义子域 `mcp.example.com`），可在 `wrangler.toml` 开启 `compatibility_flags = ["nodejs_compat"]` 并导出 `export default { fetch: handleMcp }`，通过 `npx wrangler deploy` 发布。

### 2. Vercel（Vercel Functions）

将 `geo.mcp.outDir` 设为 `"api/_data"`，创建 `api/mcp.js` 并使用 Web 标准导出：

```js
// api/mcp.js
import { catalog } from "./_data/catalog.js";
import { bodies } from "./_data/bodies.js";
import { createFolioMcpFetch } from "../mcp-core.js";

const handleMcp = createFolioMcpFetch({ catalog, bodies });

export const GET = handleMcp;
export const POST = handleMcp;
export const DELETE = handleMcp;
export const OPTIONS = handleMcp;
```

在仓库根目录 `vercel.json` 中把 `/mcp` 重写到 `/api/mcp`：

```json
{
  "rewrites": [{ "source": "/mcp", "destination": "/api/mcp" }]
}
```

### 3. Netlify（Netlify Functions）

将 `geo.mcp.outDir` 设为 `"netlify/functions/_data"`，创建 `netlify/functions/mcp.mjs`：

```js
// netlify/functions/mcp.mjs
import { catalog } from "./_data/catalog.js";
import { bodies } from "./_data/bodies.js";
import { createFolioMcpFetch } from "../../mcp-core.js";

const handleMcp = createFolioMcpFetch({ catalog, bodies });

export default async function handler(request) {
  return handleMcp(request);
}

export const config = {
  path: "/mcp",
};
```

在 `netlify.toml` 中保留静态构建目录 `publish = "dist"` 与 `functions = "netlify/functions"` 即可同域共存。

### 4. Tencent Cloud EdgeOne（EdgeOne Pages Cloud Functions）

BrushUp 线上实测方案，免费版提供 128 MB 函数包与 120 s 执行时长，适合数 MB 级全文语料。将 `geo.mcp.outDir` 设为 `"cloud-functions/data"`，创建 `cloud-functions/mcp.js`：

```js
// cloud-functions/mcp.js
import { catalog } from "./data/catalog.js";
import { bodies } from "./data/bodies.js";
import { createFolioMcpFetch } from "../mcp-core.js";

const handleMcp = createFolioMcpFetch({ catalog, bodies });

export async function onRequest({ request }) {
  return handleMcp(request);
}
```

> **EdgeOne 关键约束**：`catalog.js` / `bodies.js` 必须使用静态 `import` 且**不得**包含 `export default`（主题生成器已默认采用具名导出），否则平台会把数据文件误识别为 HTTP 路由或漏打包。

### 5. 常驻 Node.js 容器平台（DigitalOcean App Platform / Render / Fly.io / Railway）

这四个平台均可直接运行标准 Node.js HTTP 服务器，无需受 Serverless 包体或冷启动限制。将 `geo.mcp.outDir` 设为 `"server/data"`，编写 `server/mcp-server.mjs`（可同时提供 `/mcp` 并在需要时托管 `dist/`）：

```js
// server/mcp-server.mjs
import http from "node:http";
import { catalog } from "./data/catalog.js";
import { bodies } from "./data/bodies.js";
import { createFolioMcpFetch } from "../mcp-core.js";

const handleMcp = createFolioMcpFetch({ catalog, bodies });
const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (url.pathname !== "/mcp") {
    res.writeHead(404).end("Not Found");
    return;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const webReq = new Request(url, {
    method: req.method,
    headers: req.headers,
    body: hasBody && chunks.length ? Buffer.concat(chunks) : undefined,
  });
  const webRes = await handleMcp(webReq);
  res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
  if (webRes.body) {
    for await (const part of webRes.body) res.write(part);
  }
  res.end();
});

server.listen(port, "0.0.0.0", () => {
  console.log(`[folio-mcp] listening on :${port}/mcp`);
});
```

各平台接入要点：

- **DigitalOcean App Platform**：在同一个 App Spec 中配置两个组件——Static Site（`output_dir: dist`，路由 `/`）与 Web Service（`run_command: node server/mcp-server.mjs`，`routes: [{ path: /mcp }]`）。
- **Render**：将文档站部署为 Static Site，另建一个 Node Web Service 运行 `node server/mcp-server.mjs`，并在 Static Site 的 Redirects/Rewrites 中将 `/mcp` 以 Rewrite 转发到该 Web Service URL（或直接对外公布子域）。
- **Fly.io**：配合极简 Node 22+ `Dockerfile` 与 `fly.toml`（`internal_port = 3000`），执行 `fly launch` / `fly deploy` 部署为 Fly Machine；支持按区域就近调度与长连接流式传输。
- **Railway**：连接仓库并设置启动命令 `node server/mcp-server.mjs`（构建前先运行 `bun run build` 生成语料），Railway 自动注入 `PORT` 并签发 HTTPS 域名。

### 6. AWS Amplify

AWS Amplify Hosting 主打静态与 SSR 前端；若文档站以纯静态方式部署在 Amplify，推荐以下两种方式承载 `/mcp`：

1. **AWS Lambda + Function URL（或 Amplify Gen 2 `defineFunction`）**：把 `createFolioMcpFetch` 包装为 Lambda HTTP 处理函数并开启 Function URL（同时在 Lambda Function URL 控制台与响应头中放行 `OPTIONS` 与 `Access-Control-Allow-Origin`），再在 Amplify Rewrites 中把 `/mcp` 反向代理至该 Function URL（`200 (Rewrite)`）。
2. **AWS App Runner / ECS Fargate**：直接运行第 5 节的 `server/mcp-server.mjs` 容器，再通过 Amplify Rewrite 或 Route 53 子域挂载。

### 7. 开源自托管平台（Coolify / Dokku）

在自有 VPS 上通过 Coolify 或 Dokku 运行第 5 节的 `server/mcp-server.mjs` 时，**最常见的坑是反向代理默认开启响应缓冲（Proxy Buffering）**，会导致 2025-era 客户端使用的单事件 SSE 响应卡顿或超时。

- **Coolify（Traefik / Nginx）**：
  - 上述 `mcp-core.js` 已统一写入 `X-Accel-Buffering: no`。
  - 若前面挂有自定义 Nginx，为 `/mcp` 显式关闭缓冲并拉长超时：
    ```nginx
    location /mcp {
      proxy_pass http://127.0.0.1:3000;
      proxy_http_version 1.1;
      proxy_buffering off;
      proxy_cache off;
      proxy_read_timeout 300s;
      proxy_set_header Connection "";
    }
    ```
- **Dokku（Nginx）**：在仓库根目录添加 `nginx.conf.sigil`（或通过 `dokku nginx:set <app> proxy-buffering off`）禁用缓冲并将 `proxy_read_timeout` 调大后执行 `git push dokku main`。

### 8. GitHub Pages（纯静态托管方案）

GitHub Pages **不支持任何服务端函数或动态反向代理**，无法在 `*.github.io/mcp` 上直接运行 MCP 端点。标准做法：

1. 静态站点继续部署到 GitHub Pages（`llms.txt`、`llms-full.txt`、`/raw/*.md`、`/robots.txt`、`/rss.xml` 全部原生可用）。
2. 将 `server/` 或 `functions/` 的 MCP 端点独立部署到 **Cloudflare Workers**、**Vercel**、**Netlify**、**EdgeOne** 或自有 **Coolify/Dokku** 节点，绑定自定义子域（如 `https://mcp.example.com/mcp`）。
3. 在 `astro.config.mjs` 中将 `geo.mcp.endpoint` 设为该外部 HTTPS 地址，并确认端点返回正确的 CORS 响应头（上述 `mcp-core.js` 已默认开启）。

---

## 第四步：验证端点与客户端接入

### 用 `curl` 冒烟验证

```bash
curl -s -X POST https://docs.example.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

响应的 `result.tools` 中出现 `search_posts`、`get_post`、`list_categories`、`get_llms_index` 即表示端点工作正常。

### 常见 Agent 客户端配置速查

| 客户端 | 配置文件 / 命令 | 远程 URL 字段差异 |
| --- | --- | --- |
| **Claude Code** | `claude mcp add --transport http docs https://docs.example.com/mcp` | `--transport http` |
| **Cursor / Trae / Cline / Roo Code** | `~/.cursor/mcp.json`：`{ "mcpServers": { "docs": { "url": "..." } } }` | 根键 `mcpServers`，字段 `url` |
| **VS Code** | `.vscode/mcp.json`：`{ "servers": { "docs": { "type": "http", "url": "..." } } }` | 根键 `servers`（非 `mcpServers`） |
| **Antigravity（IDE / `agy`）** | `agy mcp add docs https://docs.example.com/mcp` 或 `mcp_config.json` | JSON 字段为 `serverUrl` |
| **Codex** | `codex mcp add docs --url https://docs.example.com/mcp` | `~/.codex/config.toml` 根键 `mcp_servers` |
| **opencode** | `opencode mcp add docs --url https://docs.example.com/mcp` | `type: "remote"`, `oauth: false` |
| **Devin（Desktop / CLI）** | `devin mcp add docs https://docs.example.com/mcp` | `transport: "http"` + `url` |
| **GitHub Copilot CLI** | `copilot mcp add --transport http docs https://docs.example.com/mcp` | 根键 `mcpServers`，`type: "http"` |
| **WorkBuddy / ZCode** | 分别为 `mcpServers`（`type: "http"`）与 `mcp.servers`（`type: "http"`） | 注意不要把 `http` 误写成 `streamableHttp` |
| **仅支持 stdio 的旧客户端** | `command: "npx"`, `args: ["-y", "mcp-remote", "https://docs.example.com/mcp"]` | 通过 `mcp-remote` 桥接 |

站点内建议在 `src/content/docs/use-mcp.mdx`（对应 `geo.mcp.docHref`）保留面向访客的 MCP 接入说明页，并可直接搭配组件库的 `<McpExample />` 展示对话示例。
