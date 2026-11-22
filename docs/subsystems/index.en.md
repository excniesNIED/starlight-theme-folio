# Subsystem index

> Each subsystem gets its own page once implementation starts; below are responsibilities, contracts, and status. Until a contract is settled, [`../ROADMAP.en.md`](../ROADMAP.en.md) is authoritative.

English | [中文](index.md)

| Subsystem | Responsibility | Entry | Status |
| --- | --- | --- | --- |
| Theme plugin | Assembles `customCss`, component overrides, routes, and Markdown plugins | `packages/starlight-theme-folio/index.ts` | planned |
| Chrome | Header, Sidebar, header TOC, Footer | `components/` | planned |
| ThemeSelect | Four accents plus system, in a dropdown | `components/ThemeSelect.astro` | planned |
| Fonts | Chinese and Western choices, woff2 loaded on demand | [`fonts.en.md`](fonts.en.md) | planned |
| Categories | Multi-level category tree, routes, category pages, sidebar grouping | [`categories.en.md`](categories.en.md) | planned |
| Search | `/search` page, Pagefind UI, category filters | [`search.en.md`](search.en.md) | planned |
| Answer folding | `data-answer` contract, three-state toggle, end-of-page summary | `lib/answers` | planned |
| Print | Standalone print shell and export | `print/` | planned |
| Markdown | include, highlight, abbreviations, image zoom | `markdown/` | planned |
| Kit | The 20 MDX components | `components/kit/` | planned |

## Writing requirements

- Every subsystem page covers: responsibility, external contract, dependencies, failure modes, acceptance.
- Change the document before the code; commit both together.
- Do not narrate implementation; record only the constraints a successor needs.
