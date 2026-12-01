# Chrome (shell and navigation)

> Status: finalized. Covers Head, Header, Sidebar, BlockToc, PageTitle, ReaderTip, Pagination, RelatedPosts, and Footer.

English | [中文](chrome.md)

## Responsibilities

- **Head**: emits `<meta name="theme-color">` ahead of the pre-paint inline script so theme, `data-mode`, table mode, fonts, and reader-layout attributes apply atomically; mounts `<ClientRouter />`; loads `styles/mathml.css` (default) or `katex.min.css` conditionally; outputs deduplicated titles, structured OG/social meta, JSON-LD, RSS/Markdown discoverability links, and `ai-content-policy`; optionally enables `langPref` language redirection.
- **Header, PageFrame, MobileMenuToggle, and LanguageSelect**: render site title, configurable top-level `nav`, narrow-viewport title-to-TOC pill swap, optional three-state answer toggle, sidebar-guarded drawer toggle, search trigger, social icons, reader settings, `ThemeSelect`, and Folio's **icon-only custom dropdown `LanguageSelect`** (eliminating native Windows OS `<select>` menus). `PageFrame` and `MobileMenuToggle` (backed by `lib/mobile-nav.ts`) drive `<50rem` drawers via `html[data-folio-mobile-nav="open"]` and `.main-frame` focus trapping (`inert`) to eliminate iOS Safari Popover conflicts.
- **Sidebar and SidebarSublist**: persist desktop sidebar collapse (`folio-sidebar-collapsed`), attach desktop native `popover` drawer behavior via `syncDesktopDrawerPopover` when the left column is hidden, and replace repeated inline carets with external `?url` SVG references.
- **BlockToc and MobileTableOfContents**: render a continuous visible-range highlight indicator, persisted TOC folding (`folio-toc-folded`), back-to-top button, and `tocCompact` collapsing; render an empty `MobileTableOfContents` because the Header pill handles narrow viewports.
- **PageTitle**: render an optional Notion-style `cover` parallax banner (longhand scroll-driven animation properties only), `<h1>` with `transition:animate="initial"`, description, the BrushUp-style split action button (Print / Copy & Download Markdown / "Ask AI" Web & Agent tabs / MCP link, gated by `printable`, `geo.rawMarkdown`, and `geo.mcp`), and the `copyable: false` copy guard.
- **MarkdownContent and ReaderTip**: wrap Starlight prose with an optional dismissible tip bar, question-heading fold scope, and optional encrypted gate.
- **Pagination, RelatedPosts, and Footer**: unified single-frame bordered 2-column `Pagination` and `RelatedPosts` (hybrid URL + IDF tag + category + recency scoring with deterministic build-time height-paired rows and zero client JS on docs; on-demand `lib/url-prediction.ts` hydration on 404 with confidence-gated `ink` "Best match" badge and 1/2/3-col subcategory grid), plus a 2×2 footer with dynamic copyright year sync, optional `poweredBy`, and deferred Umami analytics.

## Public contract

- Every UI string goes through `Astro.locals.t()`; single-language string literals in components are forbidden.
- Top-bar navigation comes from the `nav` option (default `[]`); multilingual sites automatically show Folio's custom icon-only `LanguageSelect` dropdown on the right side of the header.
- All UI icons use `assets/icons/*.svg?url` with `<use href>`; inline `<path>` graphics inside components are forbidden.
- Both desktop BlockToc and mobile Header TOC share `buildTocEntries` from `lib/toc.ts`: strip the `_top` synthetic root, keep a 5px column gap on skipped heading levels without floating guide lines, and perform zero DOM geometry reads on the scroll path.
- `Footer.astro` and `FullscreenShell.astro` share `scheduleFolioAnalytics` and `trackFolioPageview` from `lib/umami-stats.ts`; the footer provides a configurable 2×2 layout and opt-in single-shot on-entry Umami counters (`footer.analytics`, zero background polling, displaying `Views` and `Online`) with zero hardcoded site IDs or private brand strings in theme source.

## Dependencies

- `virtual:starlight/components/*` and `@astrojs/starlight/components/*` (`SidebarPersister`, `SidebarRestorePoint`, `MarkdownContent`).
- `virtual:starlight-theme-folio/config`, `lib/toc.ts`, `lib/reader-prefs.ts`, and `lib/sliding-indicator.ts`.

## Failure modes

- **Omitting `LanguageSelect`**: a custom Header without `LanguageSelect` leaves multilingual sites with no language switcher.
- **Shorthand animation**: using the `animation` shorthand on scroll-driven cover parallax breaks under CSS minifiers; use longhand properties only.
- **Missing `transition:animate="initial"`**: causes Astro to emit kilobytes of inline keyframe CSS per transition name.

## Verification

- Across desktop, tablet, and mobile breakpoints, header controls align to one height and the mobile TOC pill and sidebar drawer open cleanly.
- Under a multilingual config, the language selector appears in the header right group and switching to `/zh/` translates every Chrome label.
- On 1000+ heading documents, TOC tracking stays smooth, excludes `_top`, and collapses `tocCompact` ranges accurately.
