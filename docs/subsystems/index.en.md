# Subsystem index

> Each subsystem has its own page specifying responsibilities, public contract, dependencies, failure modes, and verification; option shapes live in [`../reference/options.en.md`](../reference/options.en.md).

English | [中文](index.md)

| Subsystem | Responsibility | Doc | Status |
| --- | --- | --- | --- |
| Theme plugin | Assembles `customCss`, component overrides, routes (including `/archives`, `/tags`, `/mindmap`), schema, and Markdown plugins | [`plugin.en.md`](plugin.en.md) | finalized |
| Chrome | Head, Header, Sidebar, BlockToc, PageTitle, Footer, FullscreenShell, and unified watermarks | [`chrome.en.md`](chrome.en.md) | finalized |
| ThemeSelect | Four accents plus system, 12 zero-JS Shiki code themes, and reader-settings popover | [`theme-select.en.md`](theme-select.en.md) | finalized |
| Fonts | 12 CJK and 8 Latin choices with unicode isolation and on-demand sliced loading | [`fonts.en.md`](fonts.en.md) | finalized |
| Categories | Multi-level category tree, routes, category pages, and sidebar grouping | [`categories.en.md`](categories.en.md) | finalized |
| Search | Dedicated `/search` page, Pagefind UI, and recursive multi-select category filters | [`search.en.md`](search.en.md) | finalized |
| Answer folding | `data-answer` contract, three-state toggle, four-state defaults, smooth folding, and end appendix | [`answers.en.md`](answers.en.md) | finalized |
| Print | Standalone `/print/...` shell, route conflict checks, unified watermark, and white-paper PDF export | [`print.en.md`](print.en.md) | finalized |
| Markdown | include, highlight, abbreviations, image zoom, figure math, Mermaid, unified table width solver, ```` ```table ```` / ```` ```prompt ````, and ```` ```mindmap ```` fences | [`markdown.en.md`](markdown.en.md) | finalized |
| Kit | All 37 MDX components (including `AudioPlayer`, structured `FileTree` nodes, `FuseButton`, `CopyPrompt`, `RichTable`, and `MindMap`), global Toast, and shared sliding tab indicator | [`kit.en.md`](kit.en.md) | finalized |
| Build & perf | Large-document switches (`perf.*`) and opt-in build hooks (`build.*`) | [`build-perf.en.md`](build-perf.en.md) | finalized |
| SEO & GEO | Metadata, JSON-LD, `robots.txt`, `rss.xml`, `/raw/*.md`, `llms.txt`, and MCP corpus | [`seo-geo.en.md`](seo-geo.en.md) | finalized |

## Writing requirements

- Every subsystem page covers: responsibility, external contract, dependencies, failure modes, acceptance.
- Change the document before the code; commit both together.
- Do not narrate implementation; record only the constraints a successor needs.
