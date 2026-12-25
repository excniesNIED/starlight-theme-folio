# SEO and GEO (Search & Generative Engine Optimization)

> Status: finalized. Covers `<head>` structured metadata, JSON-LD, `/robots.txt`, `/rss.xml`, opt-in `/raw/[...id].md`, `llms.txt` exports, the PageTitle "Ask AI" split button, and MCP corpus generation (including the optional SSR `/mcp` endpoint).

English | [中文](seo-geo.md)

## Responsibilities

- **Default-on SEO (`seo.*`)**:
  - Title deduplication (`dedupTitle`): removes redundant `Site | Site` suffixes on home and matching pages, with optional `homeTitle`.
  - Doc title template (`titleTemplate`, default `undefined`) and rich aggregate-page metadata (`aggregateDescriptions`, default `true`); see [Title template and aggregate metadata](#title-template-and-aggregate-metadata).
  - Structured OG / Twitter image metadata (`ogMeta`): infers `og:image:type`, adds `og:image:alt`, `og:image:secure_url`, and `twitter:image:alt`, with optional `defaultOgImage` fallback.
  - Schema.org JSON-LD (`jsonLd`): emits `Organization` + `WebSite` (with `SearchAction`) + `Blog` on home pages, and `BlogPosting` + category-backed `BreadcrumbList` on docs.
  - Chinese social sharing meta tags (`chinaSocialMeta`): `itemprop`, `qq:*`, `weibo:*`, and `bdapp:*`.
  - Auto-injected `/robots.txt` (with `Sitemap:`, plus `Disallow: <base>/sidebar-data.json` when `perf.sidebarLazy` is enabled) and zero-dependency `/rss.xml` (plus `<link rel="alternate" type="application/rss+xml">`); skips injection automatically if the site already defines its own file or page route.
  - Automatic `noindex, nofollow` for `unlisted: true` pages, plus optional `keywords` and verification tags (`google`, `baidu`, `bing`, `yandex`).
- **Opt-in GEO (`geo.*`)**:
  - `geo.rawMarkdown` (default `false`): injects `/raw/[...id].md` (automatically degrading `.mdx` sources into clean standard Markdown via `build/mdx-degrade.ts` before computing `ETag` and digest while preserving front matter and `<details data-answer>` via `unwrapDetails: false`), emits RFC 8288 `<link rel="alternate" type="text/markdown">`, and enables Copy/Download Markdown + "Ask AI" (Read in AI / Open in Agent) in `PageTitle`. Automatically enabled (with a `logger.info` notice) when `geo.mcp.serve: true` and the SSR route is injected.
  - `geo.llms` (default `false`): emits `dist/llms.txt`, optional `dist/llms-full.txt`, and per-category `dist/llms/{category}.txt` slices in `astro:build:done` (reusing `degradeMdxBody` through `cleanMarkdownBody` to degrade JSX components and expand collapsible answers), with `maxSliceBytes` recursive slicing and the `full` switch (see [llms.txt slicing and export controls](#llms-txt-slicing-and-export-controls)).
  - `geo.mcp` (default `false`): adds the "Don't see your Agent? Use MCP" link (targeting `docHref`, default `/use-mcp`) inside the PageTitle Agent tab, and when `outDir` is configured emits named-export `catalog.js` and `bodies.js` (with optional `maxBodyChunkBytes` chunking) for developer-hosted functions; `serve: true` additionally injects a built-in SSR `/mcp` Streamable HTTP endpoint (see below).

## Title template and aggregate metadata

- **`seo.titleTemplate`**: a `<title>` string template in `Head.astro` for doc pages with four placeholders:
  - `{title}`: the current page title (same source text as the page `<h1>`);
  - `{category}`: the localized name of the nearest category (`resolveCategoryChainFromId` resolves the category chain from `entry.id`, takes its last node, and `resolveCategoryName` localizes it);
  - `{rootCategory}`: the localized name of the top-level category in that chain;
  - `{site}`: the localized site title.

  When the template contains `{category}` and the page has no category chain (or is not a doc page, or `categories` is disabled), Folio **skips the template** and keeps the default title (including `dedupTitle` deduplication) instead of leaving broken separators behind. When the substituted result is non-empty, `Head.astro` uses its `dedupTitle` filter path to remove the original `<title>` from `filteredHead` and emit exactly one `<title>`. It **never alters `og:title`** and never changes the visible `<h1>`. The template targets doc pages (non-doc routes never compute a category chain).
- **`seo.aggregateDescriptions` (default `true`)**: emits richer SEO `<title>` and `description` tags on category routes (`categories-index.astro` / `categories-branch.astro`), the tag index `/tags`, tag detail `/tags/[tag]`, and `/archives`, while keeping each page's visible `<h1>` clean and short. Builders live in `lib/seo-meta.ts`:
  - `buildCategorySeoMeta`: uses the `folio.seo.categoryTitle` (default `"{name} ({count})"`) and `folio.seo.categoryDescription` (default `"Covers {names} and related notes."`) label templates. `{names}` takes up to 5 subcategory names (falling back to up to 3 sample post titles), joined by a locale-aware delimiter (`、` for Chinese, `, ` otherwise).
  - `buildTagIndexSeoMeta`: title from `folio.tags.title` and description from `folio.seo.tagIndexDescription` (default `"{count} tags covering {names}."`), with `{names}` taking the first 6 tag names.
  - `buildTagDetailSeoMeta`: uses `folio.tags.detailTitle` (default `"Tag: {tag}"`) and `folio.tags.detailDescription` (default `'{count} pages tagged "{tag}".'`) to substitute `{tag}` and `{count}`.
  - `buildArchivesSeoMeta`: title from `folio.archives.title` and description from `folio.archives.description` (default `"All {count} pages organized chronologically."`) with `{count}` substituted.

  Setting `aggregateDescriptions: false` restores the basic title and `description` behavior on aggregate routes. `lib/seo-meta.ts` also exports `formatSeoTitleTemplate`, which collapses empty bracket pairs and doubled separators left by empty category tokens and falls back to `vars.title` when empty.

## llms.txt slicing and export controls

When `geo.llms` is an object (`FolioLlmsOptions`), alongside existing fields (`siteName`, `tagline`, `summary`, `whenToUse`, `notFor`, `navLinks`, `recentLimit` default `15`, `contentPrefix`, `extraSources`) it supports:

| `llms` key | Type | Default | Behavior |
| --- | --- | --- | --- |
| `maxSliceBytes` | `number` | `0` | Byte budget per category `.txt` slice. `0` means unlimited and preserves the existing non-recursive top-level slice behavior. When `> 0` (floored and clamped non-negative at resolve time), over-budget slices with child categories are split recursively into disjoint subtree shards by `planLlmsSlices` |
| `full` | `boolean` | `true` | Whether to emit `llms-full.txt`. When `false`, skips emitting it and deletes any stale `llms-full.txt` via `fs.rmSync(..., { force: true })` |

- **Recursive shard rules**: with `maxSliceBytes > 0`, slices within budget emit `<slug>.txt` (depth-1 categories) or `<fullPath>.txt` (deeper categories). When an over-budget slice has children, the split parent appears in `llms.txt` only as a plain group header (`file: ""`), posts directly assigned to the parent go into their own `<fullPath>.txt` shard, and each child category recurses—so every document appears in exactly one `.txt` slice file. Splitting stops at `MAX_SLICE_DEPTH` (`32`); if a leaf slice (no children, or at the depth cap) still exceeds `maxSliceBytes`, it is emitted as a single file and reported through the `warn` callback. Stale `.txt` slice files under `llms/` that are no longer in the plan are deleted (never touching non-`.txt` files, pruning empty directories).
- **`llms.txt` with `full: false`**: the `## Full Exports` section omits the `[llms-full.txt]` link and instead points readers to the per-category slices below (or links back to `llms.txt` when there are no slices), followed by indented links to every slice with document counts.

## MCP static corpus chunking and URL advertising

When `geo.mcp` is enabled and `geo.mcp.outDir` is set, `astro:build:done` calls `generateMcpIndexFiles` to write `catalog.js` and `bodies.js`:

- **`maxBodyChunkBytes`** (`number`, default `0`, floored and clamped non-negative at resolve time): caps serialized `bodies` payload size. At `0` it writes a single `bodies.js` containing `export const bodies = { ... };`. When `> 0`, `buildMcpBodiesFiles` packs entries into byte-budgeted `bodies-N.js` chunks (`bodies-1.js`, `bodies-2.js`, etc.), each exporting `export const bodies = { ... }`. It also writes an aggregator `bodies.js` that statically imports them (`import { bodies as b1 } from "./bodies-1.js"` and so on) and re-exports `export const bodies = Object.assign({}, b1, b2, ...);`. The consumer contract `import { bodies } from "./bodies.js"` is unchanged.
- **Stale chunk cleanup and oversize warning**: before writing files, `generateMcpIndexFiles` runs `cleanStaleBodyChunks`, deleting every file in `outDir` matching `/^bodies-.*\.js$/`—in both single-file and chunked modes—so switching modes or shrinking chunk counts never leaves stale `bodies-*.js` behind. If a single entry's serialized size alone exceeds `maxBodyChunkBytes`, it is placed alone in its own `bodies-N.js` chunk and reported via `logger.warn` (including `docId`, byte size, and limit), never truncated.
- **MCP connect URL advertising in `llms.txt`**: `generateLlmsFiles` only writes the "MCP-compatible agents can connect to ..." line (with the read-only tool list and the `docHref` connection guide URL) when it resolves a valid MCP endpoint URL. Resolution order is:
  1. Explicit `geo.mcp.endpoint` (non-empty trimmed string);
  2. The optional 6th parameter `mcpServedUrl`—passed by `index.ts` as `${siteOrigin}${siteBasePath}/mcp` only when `geo.mcp.serve` actually injected the SSR `/mcp` route (`mcpServeEnabled === true` with truthy `geo.mcp`).

  When neither is present, `llms.txt` **does not** claim a `/mcp` connect endpoint exists, even if `geo.mcp` emitted static `catalog.js` / `bodies.js` files via `outDir`.

## SSR `/mcp` endpoint deployment model and security contract

`geo.mcp.serve` (`boolean`, default `false`) provides a built-in read-only MCP Streamable HTTP server with no custom function glue code:

### Enablement conditions and setup snippet

- Injection condition (`astro:config:setup` in `index.ts`): `options.geo.mcp && options.geo.mcp.serve` and (`config.output === "server"` or `Boolean(config.adapter)`). Otherwise it logs `logger.warn` and skips `/mcp` injection, leaving `geo.rawMarkdown` untouched.
- On successful injection: the theme sets `options.geo.rawMarkdown = true` automatically (logging via `logger.info` because `get_post` reads `/raw` bodies), asserts no host `src/pages/mcp` conflict, and calls `injectRoute` for `pattern: "/mcp"` (`entrypoint: routes/mcp.ts`). In `astro:build:done`, that URL is also forwarded to `generateLlmsFiles` as `mcpServedUrl` when `geo.llms` is enabled.
- Host `astro.config.mjs` snippet (install an adapter such as Node's `@astrojs/node` or Cloudflare's `@astrojs/cloudflare`):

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

### Deployment shape and runtime dependencies

- **Prerender and route-level guard**: `routes/mcp.ts` declares `export const prerender = false` at the top, so `/mcp` runs as an SSR function even on predominantly static sites that have an adapter configured. The handler itself also checks `geo.mcp` and its `serve` flag from the virtual config: if disabled it immediately returns plain `404 Not Found` (even if the route were mounted manually). It exports `GET`, `POST`, `OPTIONS`, and `DELETE` handlers.
- **Dynamic optional peer loading**: on its first request, `routes/mcp.ts` lazily imports `../build/mcp-server.js` via `loadMcpServerModule()` (promise-cached, cleared on rejection). `build/mcp-server.ts` imports `@modelcontextprotocol/server` (peer `^2.4.0`, Apache-2.0, declared `optional: true` in `peerDependenciesMeta`) and `zod/v4` (`zod` is already in Astro's dependency tree, though minimal standalone deployments must ensure it resolves). If dynamic import fails, the route returns HTTP `503` JSON `{ "error": "mcp_unavailable", "message": "... @modelcontextprotocol/server ..." }` with `Access-Control-Allow-Origin: *` and an install hint for the peer and `zod`. Rejected promises are not cached permanently, so later requests retry.
- **Catalog source**: `mapDocsToCatalog` reads `getCollection("docs")` and excludes `draft === true`, `unlisted === true`, `template === "splash"`, non-empty `contentPassword`, scheduled future posts (`pubDatetime` more than the 15-minute `SCHEDULED_MARGIN_MS` ahead of `Date.now()`), and docs outside `geo.mcp.contentPrefix` when set. Each `docId` matches `/raw/[...id].md` IDs, and `category` is computed via `resolveCategoryFromId` against the category tree (falling back to the first path segment or `"others"` when no tree is configured). The mapped catalog promise is cached in production and rebuilt per request in `import.meta.env.DEV`.

### Body fetching, restricted protection, and Cloudflare behavior

- **Body source and request strategy**: `get_post` bodies are fetched via `getBody(docId)`, reading source files in-process first and falling back to `<base>/raw/<segment-wise-encodeURIComponent docId>.md` (`<base>` from `normalizeBaseUrl(import.meta.env.BASE_URL)`).
  - **In-process read first**: `getBody` looks up the `docId` in `rawPropsByDocId` from the catalog mapping (skipping restricted entries) and calls `loadRawMarkdownText` exported by `raw-md.ts` to read the source file directly (running `degradeMdxDocument` for `.mdx`) with zero HTTP loopback.
  - **Static `/raw` fallback channel**: `routes/raw-md.ts` sets `export const prerender = true` (both static and SSR builds prerender `/raw/*.md` files). The fallback loader `loadAsset` prefers Cloudflare `context.locals.runtime.env.ASSETS.fetch` (falling back to HTTP `fetch` if the binding throws), otherwise same-origin `fetch` (retrying once against `context.site.origin` when `!res.ok` and origins differ), returning `null` if all attempts fail.
- **Cleanup and collapsed answers**: after fetching `/raw`, `get_post` runs `stripFrontMatter` to remove leading YAML front matter and keeps `<details data-answer>` blocks in their collapsed structure (`raw-md.ts` uses `degradeMdxDocument(..., { unwrapDetails: false })` for `.mdx`), prefixed by a header with title, URL, category, and date. `get_llms_index` also reads `/llms.txt` through the same `loadAsset` loader (so pairing `geo.mcp.serve` with `geo.llms: true` gives the full experience; without `llms.txt` the tool returns an unavailable error).
- **Restricted check before `getBody`**: during catalog mapping, `isBodyRestricted(doc.data)` (`copyable: false` and `printable !== true`) sets `restricted`. In `get_post`, **`post.restricted` is checked before calling `getBody`**: restricted posts return the policy notice (`geo.restrictedPolicy` if set, else the built-in default policy) and never trigger a body fetch. `search_posts` scores metadata only and never reads bodies; snippets for restricted posts are replaced with the restricted notice.
- **Other anti-leak gates**: `draft`, `unlisted`, `splash`, password-encrypted, and future-scheduled entries are already filtered out at the catalog layer, matching `/raw/`, RSS, and `llms*.txt` boundaries.

### The four read-only MCP tools and parameter contracts

`build/mcp-server.ts` registers exactly four tools via `server.registerTool`, all annotated `{ readOnlyHint: true, idempotentHint: true }`:

| Tool name | Parameters (Zod schema) | Behavior and return value |
| --- | --- | --- |
| `search_posts` | `query` (`string`, min length 1; space-separated terms must all match), `category` (optional `string`, restricts to that `fullPath` and its subcategories), `limit` (optional int `1`–`30`, default `10`) | Scores lowercase substring hits on title, description, and tags only (title `+8` per term, description `+3`, tags `+2`), sorted by score desc then date desc. Returns a formatted text list plus structured `{ total, results: [{ docId, title, url, category, date, snippet, restricted }] }`; never fetches bodies |
| `get_post` | `id` (`string`, min length 1; `docId`, site URL pathname, or slug / file basename) | Looks up by `docId`, URL pathname, `slug` (or basename), then path suffix. Unknown IDs return an `isError` result; restricted posts return policy text only; others fetch `/raw`, strip front matter, and return header plus Markdown |
| `list_categories` | `category` (optional `string`, restricts to that `fullPath` and its subcategories) | Returns a hierarchical text tree plus structured `{ categories: [{ fullPath, name, parent, count, posts: [{ docId, title, url }] }] }`. Unknown categories return an `isError` message listing top-level category paths |
| `get_llms_index` | No parameters | Returns the site's `llms.txt` content (from `deps.llmsIndexText` or fetched lazily via `getLlmsIndex()`), with a trailing note pointing to category full-text shards. Returns `isError` when `llms.txt` is unavailable |

### Streamable HTTP, CORS, and security boundary

- **Transport**: `handleFolioMcpRequest` calls `createMcpHandler(() => createServer(deps.getBody, deps), { legacy: "stateless", onerror })`, supporting modern Streamable HTTP clients as well as 2025-era clients via the stateless (`legacy: "stateless"`) fallback. No server session store is needed, suiting multi-instance serverless / Workers deployments. For JSON `POST` requests, `normalizeRequest` buffers the body and constructs a fresh native Web `Request` (deleting stale `content-length`) to work around runtimes with broken `Request.prototype.clone()` or stream readers.
- **CORS and preflight**: every response carries CORS headers—`Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS`, `Access-Control-Max-Age: 86400`, exposed `Mcp-Session-Id`, and allowed headers covering `Content-Type`, `Accept`, `Authorization`, `Last-Event-ID`, `Mcp-Session-Id`, `MCP-Protocol-Version`, and related MCP headers. `OPTIONS` preflight returns `204` immediately with those headers. Unhandled exceptions return HTTP `500` with a JSON-RPC 2.0 error envelope (`code: -32603`, `id: null`) and CORS headers.
- **Public read-only security model**: the built-in `/mcp` endpoint is designed for public documentation corpora, ships `Access-Control-Allow-Origin: *` by default, and includes **no built-in authentication**. Do not expose it for content libraries containing unpublished internal material without putting a gateway in front. Leak prevention relies on catalog-layer exclusions (`draft`, `unlisted`, `splash`, `contentPassword`, future-scheduled posts, non-`contentPrefix` docs) plus `restricted` body blocking. For private deployments, enforce access control for `/mcp` at the CDN / reverse-proxy layer (accounting for CORS preflight behavior of browser MCP clients) or wrap the route in host middleware.

## Public contract

- **Zero secret or draft leaks**: `draft: true` and `contentPassword` pages are never emitted into `/rss.xml`, `/raw/[...id].md`, `llms*.txt`, or MCP corpora (both static corpora and SSR `/mcp`); protected pages never render the PageTitle split menu. The SSR `/mcp` catalog additionally excludes `unlisted` and `template: "splash"` entries.
- **Two-tier content protection policy**:
  - **AI / MCP prompt guard (`copyable: false` or explicit `printable: false`)**: the shared `lib/ai-prompts.ts` generator appends the anti-copy / anti-verbatim-output clause to `PageTitle` "Ask AI" / Agent links and `McpExample` fixed 2-line copy payloads; ordinary pages that omit `printable` stay unguarded.
  - **Body redaction (`copyable: false` and `printable !== true`)**: emits `<meta name="ai-content-policy" content="restricted: ...">`, enables the prose copy/selection guard (exempting code blocks), and returns policy notices instead of body text across `/raw/`, `llms*.txt`, `bodies.js`, and SSR `get_post`.
- **Split button visibility gate**: when `geo.rawMarkdown` is disabled and a page is not `printable: true`, `PageTitle` hides the action button completely; printable-only pages render a standalone Print button with no dropdown.
- **No cloud lock-in**: runtime MCP serving has two optional paths—self-hosted functions consuming static `catalog.js` / `bodies*.js` (see [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md)), or Folio's built-in SSR `/mcp` (running on any Astro SSR adapter with direct Cloudflare `ASSETS` fetch optimization).

## Dependencies

- `components/Head.astro`, `components/PageTitle.astro`, `routes/{robots.txt,rss.xml,raw-md,mcp}.ts`.
- `build/{content-index,llms,mcp-index,mcp-server}.ts`, `lib/{seo-meta,categories,ai-prompts}.ts`, and `assets/icons/ai-*.svg`.
- Optional peer: `@modelcontextprotocol/server` (`^2.4.0`, only needed for `geo.mcp.serve` or direct use of `build/mcp-server.ts`); `zod` (from Astro's dependency tree, imported via `zod/v4`).

## Failure modes

- **Collisions with user `robots.txt` or `rss.xml`**: the integration probes `public/` and `src/pages/` first and skips auto-injection if either already exists; conflicting host `/mcp` pages throw an error instead.
- **`geo.mcp.serve` on a purely static site**: with `config.output !== "server"` and no `config.adapter`, injection is skipped with a warning and `llms.txt` never advertises a `/mcp` URL.
- **Missing peer or failed `/raw` / `llms.txt` fetch on SSR `/mcp`**: a missing peer returns `503` JSON with install instructions; an unavailable `/raw` body returns a tool `isError` response (never substituting body text from other sources); a missing `llms.txt` makes `get_llms_index` return an `isError` result.
- **Custom Content Loaders without disk paths**: `/raw/[...id].md` tries source files first and falls back to `entry.body`; static `llms` and `mcp` corpora accept `extraSources` to index additional directories.
- **Stale copy guard after client navigation**: `PageTitle` updates `html[data-folio-copyable]` on every navigation so leaving a restricted page immediately restores normal selection.

## Verification

- After building, inspect `dist/robots.txt` (including the `Disallow` rule when `sidebarLazy` is on), `dist/rss.xml`, home/doc JSON-LD, and `<link rel="alternate" type="text/markdown">`. With `seo.titleTemplate` set, confirm each page has exactly one `<title>` while `og:title` and `<h1>` are unchanged, and aggregate pages get richer `<title>` / `description` tags with clean `<h1>` headings.
- With `geo.rawMarkdown` and `geo.llms` enabled, verify `dist/raw/*.md`, `dist/llms.txt`, `dist/llms-full.txt` (present or removed per `full`), and `dist/llms/*.txt` exist and exclude password-protected pages. With `maxSliceBytes` set, confirm oversized top-level categories split into non-overlapping shards and stale shards are cleaned.
- With `geo.mcp.outDir` and `maxBodyChunkBytes` set, verify `bodies.js` statically aggregates `bodies-N.js` chunks and switching modes leaves zero stale chunks. Confirm `llms.txt` only advertises `/mcp` when `geo.mcp.endpoint` is set or `mcp.serve` SSR injection actually ran.
- On an SSR site with `geo.mcp.serve`, `initialize` and `tools/list` against `/mcp` should return the four read-only tools; removing `@modelcontextprotocol/server` should yield the `503` JSON payload; enabling the flag on a static-only site warns without injecting the route; calling `get_post` on a restricted entry returns policy text only.
- With `geo.rawMarkdown` disabled on a non-printable page, confirm no stray action button is rendered.
