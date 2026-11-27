# Component kit

> Status: finalized. Exports all 22 MDX components from `starlight-theme-folio/kit`.

English | [中文](kit.md)

## Responsibilities

Provide 22 Astro / MDX components tailored for technical docs, course notes, and interactive showcases with unified paper-and-ink styling, shared `.folio-card-surface` card primitives, keyboard accessibility, and print compatibility.

## Component inventory (22 total)

| Group | Components | Purpose |
| --- | --- | --- |
| Layout & navigation | `Tabs`, `TabItem`, `Steps`, `Accordion`, `AccordionItem`, `Timeline`, `CardGrid`, `SelectDropdown` | Shared `.tab-glider` sliding indicator, fixed-position auto-flipping dropdown, column-adaptive multi-column card layout, and keyboard navigation |
| Code & files | `CodeBlock`, `FileTree`, `Preview`, `PropsTable` | Multi-file code tabs (including `compact` Hero variant), seti file trees, live HTML preview, and API tables |
| Inline & links | `Badge`, `Kbd`, `Icon`, `LinkCard` | Semantic badges (including `variant="ink"` solid-ink pill), keycaps, bundled icons, and stretched link cards with `icon` prop/slot support |
| Media & external cards | `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo` | Lightweight repo/video cards and click-to-load video facades |
| Advanced & opt-in | `EncryptedContent`, `McpExample` | AES-256-GCM static content gate (`encrypted` option) and customizable prompt example |

## Public contract

```mdx
import { Tabs, TabItem, Steps, Badge, Kbd, SelectDropdown } from "starlight-theme-folio/kit";
```

- **`.not-content` isolation**: every component root carries `not-content` with zeroed internal margins on buttons, labels, and headings so Starlight prose rules cannot distort layout.
- **Shared sliding indicator**: `Tabs`, `CodeBlock`, and `SelectDropdown` share `data-sliding-tabs` + `data-glider-active` + `.tab-glider`; `SelectDropdown` positions its menu with `position: fixed` viewport clamping, automatic upward flip when space below is tight, full keyboard navigation (`ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Space` / `Escape`), and programmatic helpers in `lib/select-dropdown.ts`.
- **Badge & LinkCard upgrades**: `Badge` supports `variant="ink"` (high-contrast solid ink pill used for "Latest" and "Best match" labels across all four schemes); `LinkCard` accepts a bundled icon name via `icon` or a custom `<slot name="icon" />`.
- **Encryption gating**: `EncryptedContent` loads its client unlock runtime only when `encrypted: true`; page passwords come from `contentPassword` in `./schema` and never appear in HTML output.
- **Site-agnostic defaults**: `McpExample` ships generic configurable prompts with zero hardcoded private site URLs or articles; component labels are customizable via props.

## Dependencies

- `styles/kit-base.css`, `styles/kit.css`, `styles/select-dropdown.css`, `lib/sliding-indicator.ts`, `lib/select-dropdown.ts`, and `lib/kit/*`.
- `FileTree`, `Steps`, and `Tabs` processors depend on HAST utilities (`hast-util-from-html`, `hast-util-to-html`).

## Failure modes

- **Missing `.not-content`**: nested headings or list items inherit Starlight's `margin-top: var(--sl-content-gap-y)`, misaligning buttons and pills.
- **Missing `kit.css`**: components lose card borders and radii if consumers disable automatic stylesheet loading without importing `starlight-theme-folio/styles/kit.css`.

## Verification

- Demo page `/examples/components` renders interactive components cleanly across locales, all four theme schemes, and narrow viewports with no dashed link underlines.
- Code block copy buttons swap icons in place with zero size shift and no floating feedback toast.
