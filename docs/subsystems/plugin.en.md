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
| `starlight-theme-folio` | Default `folio` plugin factory and option types | Main entry; enables skin, Chrome, ThemeSelect, and reader settings |
| `starlight-theme-folio/schema` | `folioSchema` | Passed to `docsSchema({ extend: folioSchema })` to extend front matter |
| `starlight-theme-folio/kit` | All 30 MDX components | Unified Kit barrel export |
| `starlight-theme-folio/answers` | Answer folding and appendix helpers | Paired with `./answers.css` |
| `starlight-theme-folio/print` | Print route and conflict-check helpers | Paired with `./print.css` |
| `starlight-theme-folio/categories` | Category tree lookup, sidebar builder, and cards | Multi-level category utilities |
| `starlight-theme-folio/build` | `patchStarlightProseCss`, data-store, SVG, OG, LLMs, and MCP hooks | Build enhancements, GEO corpora, and large-doc optimizations |
| `starlight-theme-folio/locale` | Unified locale resolution, path localization, and 404 locale sync | Shared across injected routes and custom 404 pages |
| `starlight-theme-folio/i18n` | `folioTranslations`, `getFolioLabels`, and `folioT` | Bundled `en` / `zh-CN` UI dictionaries and helpers |
| `starlight-theme-folio/components/*` | Component override sources | Allows consumer wrapping (such as a custom demo `Footer`) |
| `starlight-theme-folio/styles/*` | Theme stylesheet sources | Direct import or override |

### Assembly order

1. `i18n:setup`: inject bundled `en` and `zh-CN` dictionaries without overwriting user-supplied translations.
2. `config:setup`: validate options (including `.woff2` suffixes on font paths), prepend theme stylesheets ahead of user `customCss`, and fill only `components` slots the user has not overridden.
3. Astro integration: register `virtual:starlight-theme-folio/config` and `virtual:starlight-theme-folio/fonts.css`, call `injectRoute` for `/search`, `/print/[...slug]`, and `/categories` when enabled, and attach `perf` and `build` hooks.

### Out of scope

- Locale declarations and translated content mirrors belong to the consuming site.
- Starlight plugins cannot mutate content collection schemas; the site must wire `folioSchema` in `src/content.config.ts`.

## Dependencies

- `@astrojs/starlight >=0.43.0 <1` and `astro >=7.0.0 <8`.
- `scopedStyleStrategy: "where"` in `astro.config` so theme selectors match Starlight's specificity assumptions.

## Failure modes

- **Invalid font extension**: any configured `woff2` path not ending in `.woff2` throws at config setup instead of failing silently at runtime.
- **Route conflict**: enabling `search: "page"`, `print: true`, or `categories` checks `src/pages/` for colliding routes and throws a descriptive error instead of shadowing silently.
- **Missing `folioSchema`**: fields such as `tocCompact`, `printable`, `cover`, and `foldQuestionHeadings` are stripped by Zod and their features stay inert.

## Verification

- `bunx astro build` succeeds with minimal `plugins: [folio()]`, and user overrides such as `components.Footer` are preserved.
- With every optional switch enabled, virtual modules, subpath exports, and injected routes pass type-checking and build cleanly.
