# SEO and GEO (Search & Generative Engine Optimization)

> Status: finalized. Covers `<head>` structured metadata, JSON-LD, `/robots.txt`, `/rss.xml`, opt-in `/raw/[...id].md`, `llms.txt` exports, the PageTitle "Ask AI" split button, and MCP corpus generation.

English | [中文](seo-geo.md)

## Responsibilities

- **Default-on SEO (`seo.*`)**:
  - Title deduplication (`dedupTitle`): removes redundant `Site | Site` suffixes on home and matching pages, with optional `homeTitle`.
  - Structured OG / Twitter image metadata (`ogMeta`): infers `og:image:type`, adds `og:image:alt`, `og:image:secure_url`, and `twitter:image:alt`, with optional `defaultOgImage` fallback.
  - Schema.org JSON-LD (`jsonLd`): emits `Organization` + `WebSite` (with `SearchAction`) + `Blog` on home pages, and `BlogPosting` + category-backed `BreadcrumbList` on docs.
  - Chinese social sharing meta tags (`chinaSocialMeta`): `itemprop`, `qq:*`, `weibo:*`, and `bdapp:*`.
  - Auto-injected `/robots.txt` (with `Sitemap:`) and zero-dependency `/rss.xml` (plus `<link rel="alternate" type="application/rss+xml">`); skips injection automatically if the site already defines its own file or page route.
  - Automatic `noindex, nofollow` for `unlisted: true` pages, plus optional `keywords` and verification tags (`google`, `baidu`, `bing`, `yandex`).
- **Opt-in GEO (`geo.*`)**:
  - `geo.rawMarkdown` (default `false`): injects `/raw/[...id].md` (automatically degrading `.mdx` sources into clean standard Markdown via `build/mdx-degrade.ts` before computing `ETag` and digest while preserving front matter and `<details data-answer>`), emits RFC 8288 `<link rel="alternate" type="text/markdown">`, and enables Copy/Download Markdown + "Ask AI" (Read in AI / Open in Agent) in `PageTitle`.
  - `geo.llms` (default `false`): emits `dist/llms.txt`, `dist/llms-full.txt`, and per-top-level-category `dist/llms/{category}.txt` in `astro:build:done` (reusing `degradeMdxBody` through `cleanMarkdownBody` to degrade JSX components and expand collapsible answers).
  - `geo.mcp` (default `false`): adds the "Don't see your Agent? Use MCP" link (targeting `docHref`, default `/use-mcp`) inside the PageTitle Agent tab, and when `outDir` is configured emits named-export `catalog.js` and `bodies.js` for developer-hosted functions (see [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md)).

## Public contract

- **Zero secret or draft leaks**: `draft: true` and `contentPassword` pages are never emitted into `/rss.xml`, `/raw/[...id].md`, `llms*.txt`, or MCP corpora; protected pages never render the PageTitle split menu.
- **Two-tier content protection policy**:
  - **AI / MCP prompt guard (`copyable: false` or explicit `printable: false`)**: the shared `lib/ai-prompts.ts` generator appends the anti-copy / anti-verbatim-output clause to `PageTitle` "Ask AI" / Agent links and `McpExample` fixed 2-line copy payloads; ordinary pages that omit `printable` stay unguarded.
  - **Body redaction (`copyable: false` and `printable !== true`)**: emits `<meta name="ai-content-policy" content="restricted: ...">`, enables the prose copy/selection guard (exempting code blocks), and returns policy notices instead of body text across `/raw/`, `llms*.txt`, and `bodies.js`.
- **Split button visibility gate**: when `geo.rawMarkdown` is disabled and a page is not `printable: true`, `PageTitle` hides the action button completely; printable-only pages render a standalone Print button with no dropdown.
- **No cloud lock-in**: runtime MCP servers are never coupled to a single host; developers deploy their chosen platform following [`../user/mcp-deployment.en.md`](../user/mcp-deployment.en.md).

## Dependencies

- `components/Head.astro`, `components/PageTitle.astro`, `routes/{robots.txt,rss.xml,raw-md}.ts`.
- `build/{content-index,llms,mcp-index}.ts`, `lib/categories.ts`, and `assets/icons/ai-*.svg`.

## Failure modes

- **Collisions with user `robots.txt` or `rss.xml`**: the integration probes `public/` and `src/pages/` first and skips auto-injection if either already exists.
- **Custom Content Loaders without disk paths**: `/raw/[...id].md` tries source files first and falls back to `entry.body`; `llms` and `mcp` accept `extraSources` to index additional directories.
- **Stale copy guard after client navigation**: `PageTitle` updates `html[data-folio-copyable]` on every navigation so leaving a restricted page immediately restores normal selection.

## Verification

- Inspect `dist/robots.txt`, `dist/rss.xml`, home/doc JSON-LD blocks, and `<link rel="alternate" type="text/markdown">` after a production build.
- With `geo.rawMarkdown` and `geo.llms` enabled, verify `dist/raw/*.md`, `dist/llms.txt`, `dist/llms-full.txt`, and `dist/llms/*.txt` exist and exclude password-protected pages.
- With `geo.rawMarkdown` disabled on a non-printable page, confirm no stray action button is rendered.
