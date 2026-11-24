# Chrome (shell and navigation)

> Status: finalized. Covers Head, Header, Sidebar, BlockToc, PageTitle, ReaderTip, Pagination, RelatedPosts, and Footer.

English | [中文](chrome.md)

## Responsibilities

- **Head**: run a pre-paint inline script that writes theme, `data-mode`, fonts, and reader-layout attributes; mount `<ClientRouter />`; load `katex.css` conditionally; emit deduplicated titles, structured OG/social meta, JSON-LD, RSS/Markdown discoverability links, and `ai-content-policy`; optionally enable `langPref` language redirection.
- **Header and LanguageSelect**: render site title, configurable top-level `nav`, narrow-viewport title-to-TOC pill swap, optional three-state answer toggle, drawer toggle, search trigger, social icons, reader settings, `ThemeSelect`, and Folio's **icon-only custom dropdown `LanguageSelect`** (eliminating native Windows OS `<select>` menus).
- **Sidebar and SidebarSublist**: persist desktop sidebar collapse (`folio-sidebar-collapsed`), attach native `popover` drawer behavior when the left column is hidden, and replace repeated inline carets with external `?url` SVG references.
- **BlockToc and MobileTableOfContents**: render a continuous visible-range highlight indicator, persisted TOC folding (`folio-toc-folded`), back-to-top button, and `tocCompact` collapsing; render an empty `MobileTableOfContents` because the Header pill handles narrow viewports.
- **PageTitle**: render an optional Notion-style `cover` parallax banner (longhand scroll-driven animation properties only), `<h1>` with `transition:animate="initial"`, description, the BrushUp-style split action button (Print / Copy & Download Markdown / "Ask AI" Web & Agent tabs / MCP link, gated by `printable`, `geo.rawMarkdown`, and `geo.mcp`), and the `copyable: false` copy guard.
- **MarkdownContent and ReaderTip**: wrap Starlight prose with an optional dismissible tip bar, question-heading fold scope, and optional encrypted gate.
- **Pagination, RelatedPosts, and Footer**: card-style prev/next navigation, tag-intersection related cards, and a clean configurable footer.

## Public contract

- Every UI string goes through `Astro.locals.t()`; single-language string literals in components are forbidden.
- Top-bar navigation comes from the `nav` option (default `[]`); multilingual sites automatically show Folio's custom icon-only `LanguageSelect` dropdown on the right side of the header.
- All UI icons use `assets/icons/*.svg?url` with `<use href>`; inline `<path>` graphics inside components are forbidden.
- Both desktop BlockToc and mobile Header TOC share `buildTocEntries` from `lib/toc.ts`: strip the `_top` synthetic root, keep a 5px column gap on skipped heading levels without floating guide lines, and perform zero DOM geometry reads on the scroll path.
- `Footer.astro` provides a configurable 2×2 layout and opt-in deferred Umami analytics (`footer.analytics`) with zero hardcoded site IDs or private brand strings in theme source.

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
