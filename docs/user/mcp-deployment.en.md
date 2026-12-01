# MCP Self-Hosting & Connection Guide

> For site authors who want to expose a remote `/mcp` endpoint alongside a static Starlight Folio site.

English | [中文](mcp-deployment.md)

## Why the theme does not bundle a runtime MCP server

`starlight-theme-folio` targets statically generated Starlight documentation sites, whereas a Model Context Protocol (MCP) Streamable HTTP endpoint requires serverless functions or a persistent HTTP container. Function directories, entry signatures, URL rewrites, and reverse-proxy buffering differ significantly across hosting providers.

Folio therefore decouples static generation from runtime compute:

1. **Build-time corpus generation**: enabling `geo.mcp` with `outDir` emits named-export ESM modules `catalog.js` (category tree, metadata, `llms.txt`) and `bodies.js` (clean Markdown bodies with drafts, password-protected pages, and restricted bodies excluded).
2. **In-site discovery hooks**: enabling `geo.rawMarkdown: true` and `geo.mcp` surfaces the "Don't see your Agent? Use MCP" link inside the PageTitle "Ask AI -> Open in Agent" tab, pointing to `geo.mcp.docHref` (default `/use-mcp`).
3. **Platform-adapted runtime**: site authors deploy the thin HTTP handler on their hosting platform of choice using the templates below.

---

## Step 1: Enable MCP corpus & discovery in `astro.config.mjs`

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
              // Emit ESM data modules for static import by your platform function
              outDir: "functions/_data",
            },
          },
        }),
      ],
    }),
  ],
};
```

Install the MCP server dependencies in the project or sub-package that deploys the function:

```bash
bun add @modelcontextprotocol/server zod
```

---

## Step 2: Create a platform-agnostic MCP core handler

This shared module relies only on Web-standard `Request` and `Response`, registers four read-only tools (`search_posts`, `get_post`, `list_categories`, `get_llms_index`), supports both the 2026 revision and 2025-era stateless clients (Claude Code / Cursor / VS Code), and sets permissive CORS headers for browser-based clients:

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

## Step 3: Platform Comparison & Deployment Recipes

### Platform Matrix

| Platform | Runtime model | Same-origin `/mcp` | Typical free / starter constraints | Key caveats |
| --- | --- | --- | --- | --- |
| **Cloudflare** (Workers / Pages Functions) | V8 Edge Isolate | Native (`functions/mcp.js` or Worker Assets) | Free tier: 3 MB compressed bundle, 10 ms CPU | Watch bundle size for large corpora; enable `nodejs_compat` |
| **Vercel** | Serverless Functions (Node.js) | Native (`api/mcp.js` + `vercel.json` rewrite) | Execution timeout & memory vary by plan | Route `/mcp` to `/api/mcp` via `rewrites` alongside static `dist/` |
| **Netlify** | Netlify Functions (Node.js) | Native (`export const config = { path: "/mcp" }`) | 10 s–26 s timeout by plan | Named exports keep `_data` modules from becoming routes |
| **Tencent Cloud EdgeOne** | Pages Cloud Functions (Node.js 20) | Native (`cloud-functions/mcp.js`) | Free tier: 1M req/mo, 128 MB bundle, 120 s timeout | Static `import` corpus modules; no `export default` on data files |
| **DigitalOcean App Platform** | Persistent Node.js Web Service | Multi-component ingress (Static + Service `/mcp`) | Paid starter instance (no free serverless tier) | Deploy as a Web Service listening on `PORT`, not a Worker job |
| **Render** | Persistent Node.js Web Service | Static site Rewrite rule or subdomain | Free Web Services spin down when idle | Idle spin-up delays first agent handshake; use always-on in prod |
| **Fly.io** | Fly Machines micro-VMs | Same machine or dedicated subdomain | Per-second billing, optional `auto_stop_machines` | Full HTTP/SSE streaming support and regional placement |
| **Railway** | Persistent Node.js container | Single container or dedicated domain | Usage-based billing, no cold starts | Bind `0.0.0.0` on `process.env.PORT` |
| **AWS Amplify** | Amplify Gen 2 + Lambda Function URL / App Runner | Amplify Rewrite rule to Function URL or subdomain | Lambda free tier: 1M requests/month | Configure CORS on both Lambda Function URL and handler headers |
| **Coolify** (open-source self-hosted) | Self-hosted Docker / Nixpacks (Traefik / Nginx) | Single container or routed `/mcp` | Bounded only by your host VPS | Set `X-Accel-Buffering: no` and disable Nginx `proxy_buffering` |
| **Dokku** (open-source self-hosted) | Self-hosted Git Push PaaS (Nginx) | Single app serving static + `/mcp` | Bounded only by your host VPS | Disable `proxy_buffering` and extend timeout via `nginx.conf.sigil` |
| **GitHub Pages** | **Static hosting only** | **Not supported natively** (pair external host) | No server-side compute | Deploy `/mcp` to Cloudflare Workers / Vercel / EdgeOne over HTTPS with CORS |

---

### 1. Cloudflare (Pages Functions / Workers)

Ideal for small-to-medium documentation corpora (within Worker compressed size limits). Set `geo.mcp.outDir: "functions/_data"` and create `functions/mcp.js`:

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

For standalone Cloudflare Workers (ideal for pairing with GitHub Pages or a custom subdomain such as `mcp.example.com`), enable `compatibility_flags = ["nodejs_compat"]` in `wrangler.toml`, export `export default { fetch: handleMcp }`, and run `npx wrangler deploy`.

### 2. Vercel (Vercel Functions)

Set `geo.mcp.outDir: "api/_data"` and create `api/mcp.js` using Web-standard method exports:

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

Add `vercel.json` at the repository root to rewrite `/mcp` to `/api/mcp`:

```json
{
  "rewrites": [{ "source": "/mcp", "destination": "/api/mcp" }]
}
```

### 3. Netlify (Netlify Functions)

Set `geo.mcp.outDir: "netlify/functions/_data"` and add `netlify/functions/mcp.mjs`:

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

Keep `publish = "dist"` and `functions = "netlify/functions"` in `netlify.toml` so static assets and `/mcp` share the same origin.

### 4. Tencent Cloud EdgeOne (EdgeOne Pages Cloud Functions)

Proven in production on BrushUp, offering a 128 MB function package limit and 120 s execution timeout on the free plan (well suited for multi-megabyte corpora). Set `geo.mcp.outDir: "cloud-functions/data"` and create `cloud-functions/mcp.js`:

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

> **EdgeOne requirement**: statically `import` `catalog.js` and `bodies.js`, and keep them as named exports (no `export default`, already enforced by Folio's generator) so EdgeOne bundles them as helper modules rather than HTTP routes.

### 5. Persistent Node.js Containers (DigitalOcean App Platform / Render / Fly.io / Railway)

All four platforms run a standard Node.js HTTP server without serverless bundle limits or cold starts. Set `geo.mcp.outDir: "server/data"` and create `server/mcp-server.mjs`:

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

Platform wiring notes:

- **DigitalOcean App Platform**: define two components in one App Spec—a Static Site (`output_dir: dist`, route `/`) and a Web Service (`run_command: node server/mcp-server.mjs`, `routes: [{ path: /mcp }]`).
- **Render**: deploy the docs as a Static Site and `server/mcp-server.mjs` as a Node Web Service, then add a Static Site Rewrite rule forwarding `/mcp` to the Web Service URL (or expose a subdomain directly).
- **Fly.io**: package `server/mcp-server.mjs` in a minimal Node 22+ `Dockerfile` with `fly.toml` (`internal_port = 3000`) and run `fly launch` / `fly deploy`; supports global regional placement and streaming responses cleanly.
- **Railway**: connect the repo, run `bun run build` during build to populate `server/data`, and start `node server/mcp-server.mjs`; Railway injects `PORT` and provisions HTTPS automatically.

### 6. AWS Amplify

AWS Amplify Hosting focuses on static sites and SSR frontends. For a static Starlight Folio site on Amplify, pair it with either:

1. **AWS Lambda + Function URL (or Amplify Gen 2 `defineFunction`)**: wrap `createFolioMcpFetch` in a Lambda HTTP handler, enable a Function URL with CORS allowed on both the AWS Lambda console and response headers, then add an Amplify `200 (Rewrite)` rule proxying `/mcp` to the Function URL.
2. **AWS App Runner / ECS Fargate**: run the `server/mcp-server.mjs` container from Section 5 and proxy `/mcp` via Amplify Rewrites or a Route 53 subdomain.

### 7. Open-Source Self-Hosted PaaS (Coolify / Dokku)

When hosting `server/mcp-server.mjs` on your own VPS via Coolify or Dokku, **reverse proxy response buffering** is the main pitfall—buffered responses stall single-event SSE replies expected by 2025-era MCP clients.

- **Coolify (Traefik / Nginx)**:
  - `mcp-core.js` sets `X-Accel-Buffering: no` automatically.
  - If routing through a custom Nginx server block, disable buffering and raise timeouts on `/mcp`:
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
- **Dokku (Nginx)**: add a custom `nginx.conf.sigil` (or run `dokku nginx:set <app> proxy-buffering off`) with buffering disabled and extended `proxy_read_timeout`, then push with `git push dokku main`.

### 8. GitHub Pages (Static-Only Pairing)

GitHub Pages **does not run serverless functions or dynamic reverse proxies**, so it cannot serve `/mcp` directly on `*.github.io`. Recommended architecture:

1. Keep hosting the static site on GitHub Pages (`llms.txt`, `llms-full.txt`, `/raw/*.md`, `/robots.txt`, and `/rss.xml` all work natively as static files).
2. Deploy the MCP endpoint to an external HTTPS host (**Cloudflare Workers**, **Vercel**, **Netlify**, **EdgeOne**, or self-hosted **Coolify / Dokku**) on a custom subdomain such as `https://mcp.example.com/mcp`.
3. Set `geo.mcp.endpoint` in `astro.config.mjs` to that external HTTPS URL and keep CORS enabled (already built into `mcp-core.js`).

---

## Step 4: Verify & Connect MCP Clients

### Smoke test with `curl`

```bash
curl -s -X POST https://docs.example.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

If `result.tools` lists `search_posts`, `get_post`, `list_categories`, and `get_llms_index`, the endpoint is ready.

### Agent client quick reference

| Client | Config file / command | Key schema differences |
| --- | --- | --- |
| **Claude Code** | `claude mcp add --transport http docs https://docs.example.com/mcp` | `--transport http` |
| **Cursor / Trae / Cline / Roo Code** | `~/.cursor/mcp.json`: `{ "mcpServers": { "docs": { "url": "..." } } }` | Root key `mcpServers`, field `url` |
| **VS Code** | `.vscode/mcp.json`: `{ "servers": { "docs": { "type": "http", "url": "..." } } }` | Root key `servers` (not `mcpServers`) |
| **Antigravity (IDE / `agy`)** | `agy mcp add docs https://docs.example.com/mcp` or `mcp_config.json` | JSON field is `serverUrl` |
| **Codex** | `codex mcp add docs --url https://docs.example.com/mcp` | `~/.codex/config.toml` root key `mcp_servers` |
| **opencode** | `opencode mcp add docs --url https://docs.example.com/mcp` | `type: "remote"`, `oauth: false` |
| **Devin (Desktop / CLI)** | `devin mcp add docs https://docs.example.com/mcp` | `transport: "http"` + `url` |
| **GitHub Copilot CLI** | `copilot mcp add --transport http docs https://docs.example.com/mcp` | Root key `mcpServers`, `type: "http"` |
| **WorkBuddy / ZCode** | `mcpServers` (`type: "http"`) and `mcp.servers` (`type: "http"`) respectively | Use `"http"`, not `"streamableHttp"` |
| **stdio-only legacy clients** | `command: "npx"`, `args: ["-y", "mcp-remote", "https://docs.example.com/mcp"]` | Bridged via `mcp-remote` |

Reserve `src/content/docs/use-mcp.mdx` (matching `geo.mcp.docHref`) as your site's visitor-facing MCP connection page; pair it with the Kit component `<McpExample />` for an interactive prompt showcase.
