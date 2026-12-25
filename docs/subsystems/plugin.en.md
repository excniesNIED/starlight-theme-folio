# Theme plugin

> Status: finalized. This document defines the assembly contract for the `starlight-theme-folio` plugin entry and its subpaths.

English | [中文](plugin.md)

## Responsibilities

- Export the default `folio(options)` Starlight plugin factory and wire the theme across `i18n:setup` and `config:setup`.
- Expose normalized plugin options to components and injected routes through the virtual module `virtual:starlight-theme-folio/config`.
- Conditionally register stylesheets, Starlight component overrides, injected routes, Markdown plugins, Expressive Code defaults, and build hooks.

## Public contract

| Entrypoint | Exports | Notes |
| --- | --- | --- |
| `starlight-theme-folio` | Default `folio` plugin factory, named `starlightThemeFolio`, `folioSchema`, plus option and utility exports (below) | Main entry; enables skin, Chrome, ThemeSelect, and reader settings |
| `starlight-theme-folio/schema` | `folioSchema` | Passed to `docsSchema({ extend: folioSchema })` to extend front matter |
| `starlight-theme-folio/kit` | All 37 MDX components | Unified Kit barrel export (adds `AudioPlayer`, `LayerCard`, `CopyPrompt`, `FuseButton`, `ButtonGroup`, `FileTreeFolder`, `FileTreeFile`) |
| `starlight-theme-folio/answers` | Answer folding and appendix helpers | Paired with `./answers.css` |
| `starlight-theme-folio/print` | Print route and conflict-check helpers | Paired with `./print.css` |
| `starlight-theme-folio/categories` | Category tree lookup, sidebar builder, and cards | Multi-level category utilities (including `buildCategorySidebar` and `collectCategoryRedirects`) |
| `starlight-theme-folio/build` | `patchStarlightProseCss`, data-store, SVG, OG, `llms`, and MCP corpus hooks | Build enhancements, GEO corpora, and large-doc optimizations |
| `starlight-theme-folio/locale` | Unified locale resolution, path localization, and 404 locale sync | Shared across injected routes and custom 404 pages |
| `starlight-theme-folio/i18n` | `folioTranslations`, `getFolioLabels`, and `folioT` | Bundled `en` / `zh-CN` UI dictionaries and helpers |
| `starlight-theme-folio/components/*` | Component override sources | Allows consumer wrapping (such as a custom demo `Footer`) |
| `starlight-theme-folio/styles/*` | Theme stylesheet sources | Direct import or override |

### Root entrypoint export groups

Beyond the default `folio` / `starlightThemeFolio` plugin factory, `index.ts` exports the following runtime helpers and types relevant to this sync (existing option types such as `FolioUserOptions`, `FolioPerfOptions`, `FolioSeoOptions`, `FolioLlmsOptions`, and `FolioMcpOptions` are also exported):

| Group | Exported symbols |
| --- | --- |
| Config and fonts | `folioSchema`, `resolveFolioOptions`, `createFolioMarkdownPlugins`, `buildFontRuntimeManifest`, `LATIN_UNICODE_RANGE`, `getFolioLabels`, `folioT` |
| Link helpers | `resolveLinkEntries`, `getSidebarLinks`, `getCategoryLinks`, `getSubtreeCategoryLinks`, `getFeedLinks`, `getLinkAliasRedirects`, `isExternalHref`, `resolveLinkTarget` |
| Toast notifications | `addToast`, `emitToast`, `initGlobalToast`, `getToastEventName`; types `ToastColor`, `ToastOptions` |
| Smooth details | `animateDetailsOpen`, `animateDetailsClose`, `initSmoothDetails` |
| Objective-answer keys | `extractObjectiveKeyFromDetails`, `normalizeObjectiveKey`; type `ObjectiveKeyResult` |
| Analytics and ads | `scheduleFolioAdSense` (alongside Umami helpers such as `scheduleFolioAnalytics` and `trackFolioPageview`) |
| Compat CSS and legacy layer build | `createFolioCompatCssPlugin`, `applyFolioCompatCss`, `applyColorMixFallback`, `flattenLayeredCss`, `emitFolioLegacyLayersCss` |
| New option types | `FolioAdsenseOptions`, `FolioCategoryGroup`, `FolioCompatOptions`, `FolioLinkEntry`, `FolioLinkPlacement`, `ResolvedFolioLinkEntry` (re-exported from `./options.js`) |

### Stylesheet assembly (`customCss`)

`config:setup` prepends the following `folioCss` array, in exact order, ahead of the host's `config.customCss` (`options.answers`, `options.perf.sidebarLazy`, and `options.compat.browserNotice` are conditional):

```ts
const folioCss = [
  "starlight-theme-folio/styles/palette.css",
  "starlight-theme-folio/styles/code-themes.css",
  "starlight-theme-folio/styles/fonts.css",
  "starlight-theme-folio/styles/base.css",
  "starlight-theme-folio/styles/layout.css",
  "starlight-theme-folio/styles/chrome.css",
  "starlight-theme-folio/styles/doc-prose.css",
  "starlight-theme-folio/styles/kit-base.css",
  "starlight-theme-folio/styles/kit.css",
  "starlight-theme-folio/styles/kit-new.css",
  "starlight-theme-folio/styles/kit-buttons.css",
  "starlight-theme-folio/styles/file-tree.css",
  "starlight-theme-folio/styles/kit-enhance.css",
  ...(options.answers ? ["starlight-theme-folio/styles/answers.css"] : []),
  "starlight-theme-folio/styles/tables.css",
  "starlight-theme-folio/styles/toast.css",
  ...(options.perf.sidebarLazy ? ["starlight-theme-folio/styles/sidebar-lazy.css"] : []),
  ...(options.compat.browserNotice
    ? ["starlight-theme-folio/styles/browser-notice.css"]
    : []),
];
```

Component slot overrides follow the existing list (`Head`, `Header`, `PageFrame`, `Sidebar`, `MarkdownContent`, `Footer`, `Search`, etc.) and still fill only slots the host has not explicitly set. When `config.pagefind !== false`, `DEFAULT_PAGEFIND_EXCLUDES` (12 entries including `[data-pagefind-ignore]`, `.folio-related`, `.katex-mathml`, and `math annotation`) are deduplicated and merged with user `excludeSelectors`, keeping Starlight's Pagefind enabled by default.

### Injected routes and Astro integration hooks

`createFolioAstroIntegration` calls `injectRoute` conditionally inside `astro:config:setup`:

| Route pattern | Entrypoint | Injection condition |
| --- | --- | --- |
| `/search` (plus non-root locale prefixes) | `routes/search.astro` | `search: "page"` (default) |
| `/print/[...slug]` | `routes/print.astro` | `print: true` |
| `/categories` and `/categories/[...cata]` (plus non-root locale prefixes) | `routes/categories-index.astro`, `routes/categories-branch.astro` | `categories` configured (prefix from `categories.basePath`) |
| `/archives` (plus non-root locale prefixes) | `routes/archives.astro` | `archives` enabled |
| `/tags`, `/tags/[tag]` (plus localized param route) | `routes/tags-index.astro`, `routes/tags-detail.astro`, `routes/tags-detail-localized.astro` | `tags` enabled |
| `/mindmap` (plus non-root locale prefixes) | `routes/mindmap.astro` | `mindmap` enabled |
| `/robots.txt`, `/rss.xml` | `routes/robots.txt.ts`, `routes/rss.xml.ts` | `seo.robots` / `seo.rss` enabled and no matching file in host `public/` or `src/pages/`; `robots.txt` automatically appends `Disallow: <base>/sidebar-data.json` when `perf.sidebarLazy` is enabled |
| `/mcp` | `routes/mcp.ts` | `geo.mcp.serve: true` and `config.output === "server"` or `config.adapter` present (also auto-enables `geo.rawMarkdown`); otherwise `logger.warn` and skip injection |
| `/raw/[...id].md` | `routes/raw-md.ts` | `geo.rawMarkdown` is `true` (including auto-enable from `mcp.serve`) |
| `/sidebar-data.json` | `routes/sidebar-data.json.ts` | `perf.sidebarLazy: true` and the host defines neither a `sidebar-data.json` page nor `public/sidebar-data.json` |

In addition to fixed conditional routes, `astro:config:setup` handles:

- **Markdown plugins**: when the host uses `unified()` from `@astrojs/markdown-remark`, `createFolioMarkdownPlugins` attaches remark / rehype plugins (including `remarkPrompt` when `markdown.prompt: true`); otherwise it logs a hint when relevant Markdown features are on.
- **Redirect merging**: merges `linkRedirects` from link `aliases` (`getLinkAliasRedirects`) with `categoryRedirects` from category `redirectTo` (`collectCategoryRedirects`, expanded with `/<locale><from>` to `/<locale><to>` mappings for every non-root locale), then calls `updateConfig({ redirects })`. Spread order is `...linkRedirects`, `...categoryRedirects`, then `...config.redirects`, so host-defined `config.redirects` keys always win.
- **Prefetch strategy**: when `perf.prefetchStrategy` is set, calls `updateConfig` to assign `prefetch.defaultStrategy` (preserving other fields on an object `config.prefetch`); leaves host `prefetch` untouched when unset.
- **Vite plugins and build targets**: always registers the virtual-modules plugin `starlight-theme-folio-virtual-modules` (`virtual:starlight-theme-folio/config` and `virtual:starlight-theme-folio/fonts.css`) and dev middleware `starlight-theme-folio-mindmap-assets`. Adds `createFolioCompatCssPlugin({ enabled: true, rootDir })` (`enforce: "pre"`) when `compat.colorMixFallback || compat.legacyBrowsers`. When `compat.legacyBrowsers` is on, also adds `starlight-theme-folio:client-target` (setting `build.target` to `chrome90`, `edge90`, `firefox90`, `safari14`, `ios14` inside `configEnvironment` for `client` only) and sets `vite.build.cssTarget` to the same list via `updateConfig`. `prosePatch` and data-store externalizer plugins are added on demand, and `assetsInlineLimit` keeps icon SVGs external while honoring user numeric/function settings.
- **Build completion (`astro:build:done`)**: writes emitted MindMap assets, runs the `categories.onUncategorized` check, calls `emitFolioLegacyLayersCss(finalDist, logger)` to emit `dist/folio-legacy-layers.css` when `compat.legacyBrowsers` is on, and runs SVGO and OG generation when enabled. It then calls `generateLlmsFiles(..., mcpServedUrl)` (6th parameter is the site's full `/mcp` URL only when `geo.mcp.serve` actually injected the SSR route) and `generateMcpIndexFiles`.

### `Head.astro` head assembly

- **`<title>` control**: supports `seo.dedupTitle` and `seo.titleTemplate`; when a replacement title exists, `filteredHead` removes the original `<title>` and emits a single `<title>` without touching `og:title` or `<h1>`.
- **AdSense account tag**: when `adsense` is enabled, appends `<meta name="google-adsense-account" content={adsense.client}>` (the loader script itself is injected lazily by `scheduleFolioAdSense` from `Footer.astro`).
- **Inline `bootstrapScript`**: runs `applyPrefs(document)` inline on first load to apply paper, font, and code-theme attributes and marks the root with `data-folio-prefs-ready="1"`. It registers `astro:before-swap` (calling `applyPrefs` on `event.newDocument`) and `astro:after-swap` (re-calling `applyPrefs(document)` on the active `document`) listeners so reader preferences survive ClientRouter navigations.
- **Legacy browser script**: appends the inline `legacyLayerInlineLoaderScript(baseUrl)` when `compat.legacyBrowsers: true`; modern browsers return immediately because `CSSLayerBlockRule` exists, making zero extra requests.

### Assembly order

1. `i18n:setup`: inject bundled `en` and `zh-CN` dictionaries without overwriting user-supplied translations.
2. `config:setup`: resolve and validate options (link category paths, `.woff2` suffixes, non-empty `adsense.client`, etc.), merge `customCss` (theme styles first, user `customCss` last), fill only unset `components` slots, merge Pagefind `excludeSelectors`, and register the Astro integration.
3. Astro integration: register virtual modules, conditional routes, redirects, and Vite plugins, then run the `astro:build:done` post-build chain.

### Out of scope

- Locale declarations and translated content mirrors belong to the consuming site; link `aliases` do not automatically gain non-root locale prefix redirects (configure host `redirects` explicitly if needed).
- Starlight plugins cannot mutate content collection schemas; the site must wire `folioSchema` in `src/content.config.ts`.
- The 37 `starlight-theme-folio/kit` components are for direct `.mdx` or Astro use; the plugin never rewrites prose into JSX automatically.

## Dependencies

- `@astrojs/starlight >=0.43.0 <1` and `astro >=7.0.0 <8`.
- `scopedStyleStrategy: "where"` in `astro.config` (a missing setting logs a warning; theme selectors rely on its zero-specificity assumption).
- `geo.mcp.serve` at runtime needs optional peer `@modelcontextprotocol/server` (`^2.4.0`, Apache-2.0, marked optional in `peerDependenciesMeta`); `zod` comes from Astro's dependency tree. Without the MCP peer installed, `/mcp` returns a 503 JSON response with an install hint and static builds remain unaffected.

## Failure modes

- **Invalid font extension**: any configured `woff2` path not ending in `.woff2` throws at config setup instead of failing silently at runtime.
- **Invalid link or ad config**: duplicate link `id` or `aliases`, non-`/` aliases, unknown `category` outside `categories.tree`, invalid `pubDatetime`, or an empty `adsense.client` makes `resolveFolioOptions` throw immediately with the offending entry ID.
- **Route conflict**: enabling `search: "page"`, `print: true`, `categories`, `geo.rawMarkdown`, or SSR `/mcp` checks `src/pages/` for colliding routes and throws a descriptive error instead of shadowing silently. `/robots.txt`, `/rss.xml`, and `/sidebar-data.json` skip injection automatically if the host already defines them.
- **`geo.mcp.serve` on a purely static site**: without `output: "server"` or an adapter, the integration only logs `logger.warn` and skips `/mcp` injection; the build continues.
- **Missing `folioSchema`**: fields such as `tocCompact`, `printable`, `cover`, and `foldQuestionHeadings` are stripped by Zod and their features stay inert.

## Verification

- `bunx astro build` succeeds with minimal `plugins: [folio()]`, and user overrides such as `components.Footer` and `config.redirects` are preserved.
- With every optional switch enabled, virtual modules, subpath exports (37 Kit components and all root named exports), and injected routes pass type-checking and build cleanly.
