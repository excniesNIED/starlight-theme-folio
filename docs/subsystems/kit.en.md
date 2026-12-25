# Component kit

> Status: finalized. Exports all 37 MDX components from `starlight-theme-folio/kit`.

English | [中文](kit.md)

## Responsibilities

Provide 37 Astro / MDX components tailored for technical docs, course notes, and interactive showcases with unified paper-and-ink styling, shared `.folio-card-surface` card primitives, arbitrary container nesting (`.folio-prose-slot` and `folio:container-reveal`), keyboard accessibility, and print compatibility. Global Toast notifications, smooth folding animations, row-first equal-gap card grids, and file-tree copy interactions share one Kit runtime and degrade cleanly to plain text in non-web outputs.

## Component inventory (37 total)

| Group | Components | Purpose |
| --- | --- | --- |
| Layout & navigation | `Tabs`, `TabItem`, `Steps`, `Accordion`, `AccordionItem`, `Timeline`, `CardGrid`, `Columns`, `Column`, `SelectDropdown` | Shared `.tab-glider` sliding indicator, URL `#hash` direct-linking and reveal broadcasts in `Tabs`, smooth auto-flipping dropdowns, row-first equal-gap or waterfall `CardGrid`, scoped nested accordions, and keyboard navigation |
| Rich content containers | `RichTable`, `Row`, `Cell`, `Callout`, `Card`, `LayerCard` | Block-level multi-column tables (spans, embedded code/math/cards, unified column-width solver), 7-variant Lucide callouts, unified paper cards, and layered surface cards |
| Code, files & actions | `CodeBlock`, `FileTree`, `FileTreeFolder`, `FileTreeFile`, `Preview`, `PropsTable`, `CopyPrompt`, `FuseButton`, `ButtonGroup` | Multi-file code tabs (including `compact`), file trees with links/extraction codes/cloud download headers plus structured nodes, live HTML preview, API tables, prompt copy cards, countdown undo buttons, and joined button groups |
| Inline & links | `Badge`, `Kbd`, `Icon`, `LinkCard` | Semantic badges (including `variant="ink"` solid-ink pill), platform-aware keycaps, 136 bundled icons, and stretched link cards with `icon` prop/slot support |
| Media & external cards | `AudioPlayer`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo` | Audio player with playlists, rate popover, and bilingual LRC lyrics; lightweight repo/video cards and click-to-load video facades |
| Advanced & opt-in | `MindMap`, `EncryptedContent`, `McpExample` | Pure-SVG interactive MindMap (14 layouts, unified watermarks, preview-faithful multi-format export), AES-256-GCM static content gate, and customizable prompt example |

## Public contract

```mdx
import {
  Tabs,
  TabItem,
  Steps,
  Badge,
  Kbd,
  SelectDropdown,
  AudioPlayer,
  LayerCard,
  CopyPrompt,
  FuseButton,
  ButtonGroup,
  FileTree,
  FileTreeFolder,
  FileTreeFile,
} from "starlight-theme-folio/kit";
```

- **`.not-content` isolation**: every component root carries `not-content` with zeroed internal margins on buttons, labels, and headings so Starlight prose rules cannot distort layout.
- **Shared sliding indicator**: `Tabs`, `CodeBlock`, and `SelectDropdown` share `data-sliding-tabs` + `data-glider-active` + `.tab-glider`; `SelectDropdown` positions its menu with `position: fixed` viewport clamping, automatic upward flip when space below is tight, full keyboard navigation (`ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter` / `Space` / `Escape`), and programmatic helpers in `lib/select-dropdown.ts`.
- **Badge & LinkCard upgrades**: `Badge` supports `variant="ink"` (high-contrast solid ink pill used for "Latest" and "Best match" labels across all four schemes); `LinkCard` accepts a bundled icon name via `icon` or a custom `<slot name="icon" />`.
- **Encryption gating**: `EncryptedContent` loads its client unlock runtime only when `encrypted: true`; page passwords come from `contentPassword` in `./schema` and never appear in HTML output.
- **Site-agnostic defaults**: `McpExample` ships generic configurable prompts with zero hardcoded private site URLs or articles; component labels are customizable via props.

### AudioPlayer

`AudioPlayer` provides full audio playback, playlists, draggable scrubbing with hover time preview, playback speed control, volume control, and a synced lyrics panel.

| Prop | Type & default | Description |
| --- | --- | --- |
| `src` | `string` | Single-track URL; used as the sole track when `tracks` is omitted or empty. Either `src` or a non-empty `tracks` is required, otherwise the build throws |
| `title` / `artist` / `album` | `string` | Track metadata; missing `title` falls back to the filename without extension, then to a localized default title |
| `duration` | `string` | Initial duration label (replaced by media duration once metadata loads) |
| `cover` | `string \| false`, default `"auto"` | Cover image URL, `"auto"` (same-name probe), `"none"`, or `false` (always render the music icon) |
| `lyrics` / `lrc` | `string \| false` | Inline LRC text (containing `[mm:ss`), `.lrc` URL, `"auto"`, or `false` (disable lyrics); `lrc` is the alias used when `lyrics` is omitted |
| `tracks` | `AudioTrackInput[]` | Playlist entries with `src` and optional `title`, `artist`, `album`, `duration`, `cover`, `lyrics`/`lrc`. Renders a playlist panel when more than one track exists and `variant` is not `compact` |
| `variant` | `"full" \| "compact"`, default `"full"` | `compact` renders a compact layout without the bottom playlist panel |
| `layout` | `"full" \| "center" \| "half"`, default `"full"` | Width tier on the outer `.kit-card-layout` wrapper, compatible with `rehype-card-grid` half-width grouping |
| `seekStep` | `number`, default `10` | Rewind / fast-forward step in seconds |
| `defaultLyricsOpen` / `defaultPlaylistOpen` | `boolean`, default `false` | Whether the lyrics panel / playlist panel starts open. Lyrics toggle is hidden automatically when no lyrics exist |
| `loop` | `"list" \| "one" \| "none"`, default `"list"` | Initial loop mode; the loop button cycles modes at runtime |
| `class` | `string` | Extra class names on the `<figure class="folio-audio">` root |

Runtime behavior and events:

- **Cache before play**: before first playback of a track, the runtime fetches it with a progress indicator into an in-memory Blob URL cache (reused across instances for the same `src`). On CORS or network failure it falls back to direct streaming. `astro:before-swap` stops and tears down all players.
- **Rate popover**: a continuous 0.1x–3.0x slider (`0.01` step) plus `0.5` / `1.0` / `1.5` / `2.0` / `2.5` / `3.0` preset chips, mounted on `<body>` with `position: fixed` viewport clamping to escape ancestor `overflow` clipping.
- **Persisted preferences**: rate, volume, and mute state are stored in `localStorage` under `folio-audio-rate` (0.1–3.0, default `1`), `folio-audio-vol` (0–1, default `0.8`), and `folio-audio-muted` (`"1"` when muted).
- **Automatic cover and lyrics discovery**: during SSG builds for site-local `/...` URLs, the component looks in `public/` for a same-name cover (`.webp`, `.avif`, `.jpg`, `.jpeg`, `.png`, `.svg`) and `.lrc` / `.txt` lyrics, inlining lyrics up to 64 KiB directly into HTML (otherwise using the URL). Remote URLs and build-time misses fall back to client probing (`.webp` / `.jpg` / `.png` covers and `.lrc` / `.txt` lyrics). Explicit local `.lrc` URLs up to 64 KiB are also inlined at build time.
- **Bilingual LRC and click-to-seek**: lines sharing a timestamp merge into original text plus translation (`trans`) and highlight together; clicking a lyric line seeks to its timestamp; wheel/touch scrolling pauses auto-follow until the resync button is clicked.
- **Outgoing event**: track changes dispatch a bubbling `folio:audio-track` CustomEvent from `<figure data-folio-audio>` with `detail: { index, track }` (`track` is the normalized `NormalizedAudioTrack`).
- **External control events**: dispatch `CustomEvent`s on the specific `<figure data-folio-audio>` element (not `document`):
  - `folio:audio-select`: `detail: { index: number; autoPlay?: boolean }` selects a track by index (wrapped modulo playlist length).
  - `folio:audio-seek`: `detail: { time: number; autoPlay?: boolean }` seeks to a time in seconds; starts playback when `autoPlay` is true and audio is paused.

```mdx
<AudioPlayer
  src="/audio/intro.mp3"
  title="Episode 01"
  artist="Folio Lab"
  seekStep={15}
  defaultLyricsOpen
/>

<AudioPlayer
  variant="compact"
  loop="one"
  tracks={[
    { src: "/audio/one.mp3", title: "First", cover: false },
    { src: "/audio/two.mp3", title: "Second", lyrics: "/audio/two.lrc" },
  ]}
/>
```

Programmatic control from external scripts:

```js
const player = document.querySelector("figure[data-folio-audio]");
player?.dispatchEvent(new CustomEvent("folio:audio-select", { detail: { index: 1, autoPlay: true } }));
player?.dispatchEvent(new CustomEvent("folio:audio-seek", { detail: { time: 42, autoPlay: true } }));
player?.addEventListener("folio:audio-track", (event) => {
  console.log(event.detail.index, event.detail.track.src);
});
```

### LayerCard and CopyPrompt

`LayerCard` is a layered surface wrapper built on `Card`: a tinted outer frame with a bordered inner body (`.folio-layer-card`, `.folio-layer-card--{orientation}`).

- Props: `title?: string` (forwarded to `Card`), `orientation?: "vertical" | "horizontal"` (default `"vertical"`, header orientation), and `class?: string`.
- Slots: default `<slot />` content goes into the card body; `<slot name="header" />`, when present, is forwarded to `Card`'s `header` slot.

`CopyPrompt` renders a prompt text card with a header label and plain-text copy button (`.folio-copy-prompt.folio-code.not-content`):

| Prop | Type & default | Description |
| --- | --- | --- |
| `text` | `string` (required) | Prompt plain text split on blank lines into `<p class="folio-copy-prompt-p">` paragraphs inside `.folio-copy-prompt-text` (intra-paragraph line breaks preserved); Markdown inside `text` is not parsed |
| `label` | `string`, default `"Prompt"` | Header label text (paired with the prompt icon) |
| `copyable` | `boolean`, default `true` | Whether to render the top-right copy button. The button is visible by default; clicking copies plain text and swaps in a check icon in place |

The matching ```` ```prompt ```` fence is compiled by `remark-prompt` into the exact same DOM as `<CopyPrompt>` (pure mdast `data.hName` / `data.hProperties` / `data.hChildren` nodes, working in `.md` and `.mdx` without `rehype-raw`). Fence meta supports `label="..."` or `title="..."` (quoted or bare values) to override the default `"Prompt"` label. Fences always include the copy button. Card font size and paragraph spacing bind to the reader preferences `--folio-doc-font-size` and `--folio-doc-block-gap` (the print shell pins paper font size and 1.65 line height); on click, the shared `lib/kit/code-copy.ts` handler uses `extractPromptPlainText` from `lib/kit/prompt-text.ts` to join paragraph texts with `\n\n`.

```prompt label="Code review prompt"
Review the following diff for correctness, edge cases, and missing tests.
Return findings ordered by severity with file and line references.
```

```mdx
<LayerCard title="Quick start" orientation="horizontal">
  <p>Inner body content</p>
</LayerCard>

<CopyPrompt
  label="System prompt"
  text="Summarize the article in three bullet points."
/>
```

### FuseButton and ButtonGroup

`FuseButton` is a delayed-confirm action button with a pure CSS countdown ring, suited for destructive actions:

- Props: `label: string` (required), `seconds?: number` (default `5`, clamped to at least `1` second), `variant?: "default" | "danger"` (default `"danger"`), `doneLabel?: string` (brief confirmation label flashed for about 1.6s; restores immediately when omitted), `undoLabel?: string` (armed label; defaults to the localized string, "撤销" in Chinese and `"Undo"` in English), `id?: string`, `class?: string`, and `type?: "button" | "submit"` (default `"button"`).
- First click arms the fuse: original button children move into a hidden in-flow placeholder while exact pixel `width` and `height` are locked for zero size shift. A pure CSS ring animation drives the countdown; JS only refreshes the integer seconds every 250ms.
- Clicking again during the countdown or pressing `Escape` cancels (undoes) and restores the original content and dimensions immediately. The button click handler calls `preventDefault()` and `stopPropagation()`.
- Natural countdown completion dispatches a bubbling `folio:fuse-confirm` CustomEvent with `detail: { id }` (`id` comes from the button's `id` attribute, so pass an explicit `id` when distinguishing actions), followed by the optional `doneLabel` flash.
- Navigation (`astro:before-swap`), DOM removal, or setting `disabled` automatically cancels pending fuses. Programmatic helpers live in `starlight-theme-folio/lib/kit/fuse-button.ts` (`initFuseButtons`, `fuseClick`, `bindFuseButton`, `cancelFuse`, `isFuseArmed`).

`ButtonGroup` wraps related action buttons in a single `.folio-btn-group.not-content` frame with `role="group"`:

- The container owns the outer 1px border, `--folio-radius-md` radius, and `var(--folio-pill-shadow)`. Child buttons drop their own outer borders, radii, shadows, and margins, separated by inner hairline dividers (`1px solid var(--sl-color-hairline)`).
- Child buttons share a uniform 2rem outer height (`calc(2rem - 2px)` inner height) and `0.8125rem` font size with no wrapping; hover, active, and armed states never change dimensions.

```mdx
<ButtonGroup>
  <button type="button" class="folio-q-btn">Preview</button>
  <FuseButton
    id="clear-cache"
    label="Clear cache"
    seconds={5}
    variant="danger"
    undoLabel="Undo"
    doneLabel="Cleared"
  />
</ButtonGroup>

<script>
  document.addEventListener("folio:fuse-confirm", (event) => {
    if (event.detail.id === "clear-cache") console.log("Confirmed clear-cache");
  });
</script>
```

### FileTree and structured nodes

`FileTree` supports both classic `<ul><li>` list syntax and structured `<FileTreeFolder>` / `<FileTreeFile>` children. If the rendered slot HTML contains `data-folio-ft-node` (structured nodes), it runs the structured processor; otherwise it uses the classic processor wrapped in `<starlight-file-tree>`.

Root props:

| Prop | Type & default | Description |
| --- | --- | --- |
| `label` / `dirLabel` | `string` | Tree `aria-label` and localized directory screen-reader label (defaults to Starlight's `fileTree.directory`) |
| `variant` | `"default" \| "download"`, default `"default"` | Automatically upgraded to `"download"` when a valid `provider` is given |
| `provider` | `string`, default `""` | Cloud provider id/name or alias (such as `baidu`, `quark`, `pan123` (alias `123pan`), `aliyundrive`, `115`, `gdrive`, `icloud`, `mega`, `onedrive`, `github`, or a custom name; also accepts any other provider key from `lib/kit/cloud-providers.ts`) |
| `providerName` / `providerIcon` | `string` | Custom provider display name and icon (Folio icon name or external SVG fragment URL like `.../icons.svg#i`) |
| `showHeader` | `boolean`, default `true` | Show the download header bar in download mode (provider icon, title, provider name and alias) |
| `title` / `description` | `string` | Header title (defaults to localized downloads label) and description subtitle (when a provider is resolved, the subtitle shows provider name and alias instead) |
| `links` | `FileTreeDownloadLinks` | Provider-keyed link overrides matched by provider alias. Values can be a URL string, `null` / `false` (suppress link override), or `{ href?, target?, extractionCode?, description?, size? }`. Inherited by structured child nodes and override node-level values |
| `labels` | `{ openLink?: string; copyCode?: string; downloadFrom?: string }` | Label overrides for open-link, copy-code, and download actions |
| `class` | `string` | Extra classes on `<section class="folio-ft-wrap">` |

Classic `<ul><li>` syntax upgrades:

- A directory ends with `/` or contains a child `<ul>`. An `<a href="...">` as first child or inside the comment area (or a leading Markdown link) becomes an inline open/download action button; external `http(s)://` links default to `target="_blank"` when no `target` is set.
- Text like `提取码：abcd` or `[提取码: abcd]` in comments or HTML comments (matching 2–32 alphanumeric, `_`, or `-` characters) is extracted into an extraction-code copy badge without polluting the visible comment text.

Structured child props:

- `FileTreeFolder`: `name: string` (required), `icon?: string`, `openIcon?: string`, `closedIcon?: string` (Folio icon name or external SVG fragment URL; open/closed icons fall back to `icon` when specific overrides are omitted), `href?: string`, `target?: string`, `defaultOpen?: boolean` and alias `open?: boolean` (resolved as `open ?? defaultOpen ?? true`), `size?: string`, `badge?: string`, `description?: string` and alias `comment?: string`, `provider?: string`, `extractionCode?: string`, `links?: FileTreeDownloadLinks`. Collapses via native `<details>`.
- `FileTreeFile`: `name: string` (required), `icon?: string` (defaults to a Seti icon derived from the file name), `href?: string`, `target?: string`, `size?: string`, `badge?: string`, `description?: string` / `comment?: string`, `provider?: string`, `extractionCode?: string`, `links?: FileTreeDownloadLinks`.

Clicking any extraction-code badge copies the code and fires a global `addToast` notification (`color: "success"` on success, `color: "warning"` on failure, `timeout: 3600`). The entire tree wrapper carries `data-pagefind-ignore` so Pagefind skips it.

```mdx
<FileTree provider="quark" title="Course resources" links={{ quark: { extractionCode: "xy12" } }}>
  <FileTreeFolder name="week-01" defaultOpen description="Slides and datasets" size="42 MB">
    <FileTreeFile name="slides.pdf" href="https://pan.example.com/s/abc" extractionCode="abcd" badge="PDF" />
    <FileTreeFile name="notes.zip" provider="quark" extractionCode="q7k9" />
  </FileTreeFolder>
</FileTree>

<FileTree variant="download" provider="baidu">
  <ul>
    <li>
      dataset.zip
      <a href="https://pan.baidu.com/s/example">Download</a> 提取码：abcd
      <ul>
        <li>readme.md</li>
      </ul>
    </li>
  </ul>
</FileTree>
```

### Kbd and CardGrid enhancements

`Kbd` renders platform-aware shortcut keycaps:

| Prop | Type & default | Description |
| --- | --- | --- |
| `keys` | `string \| string[]`, default `""` | `+`-separated shortcut string (such as `"Ctrl+Shift+P"`) or key array |
| `keyName` | `string`, default `""` | Single-key or shortcut alias used when `keys` is empty (such as `<Kbd keyName="Mod+K" />`) |
| `platform` | `"auto" \| "win" \| "linux" \| "mac"`, default `"auto"` | `auto` pre-renders the `win` shape on the server and re-resolves from `navigator.userAgent` on the client |
| `size` | `"sm" \| "md" \| "lg"`, default `"md"` | Keycap size tier (`.is-size-*`) |
| `separator` | `string`, default `"+"` | Separator text rendered between keys |

- `mod` (alongside `meta`, `cmd`, `win`, `super`, etc.) resolves on macOS to a `Cmd` (Command) icon keycap, on Windows to the `Win` icon keycap, and on Linux to a `Super` icon keycap. `Ctrl` (Mac icon), `Option`/`Alt`, `Shift`, `Enter`, `Tab`, and `Backspace` also have vector icons.
- Client-side re-rendering escapes `&`, `<`, `>`, `"`, and `'` in generated HTML/attributes and updates `aria-label` on both the wrapper and each `<kbd>`.

`CardGrid` is an explicit CSS Grid container for cards:

- Props: `columns?: 2 | 3` (default `2`) and `flow?: "row" | "column"` (default `"row"`).
- `flow="row"` preserves left-to-right, top-to-bottom DOM order while `initCardGrids()` (`lib/kit/card-grid.ts`) assigns negative `margin-top` offsets so each card in a column sits exactly `rowGap` below the card above it (equal-gap row-first layout), eliminating masonry gaps without reordering reading/tab order. `flow="column"` adds `.folio-card-grid--flow-column` for a CSS multi-column waterfall.
- On content pages `MarkdownContent.astro` calls `initFolioKitEnhancements()` automatically, which runs `initCardGrids`. Layout recalculates via `ResizeObserver`, `folio:container-reveal`, `astro:page-load`, and `document.fonts.ready`; negative margins are cleared in print contexts.

```mdx
<CardGrid columns={2} flow="row">
  <LinkCard title="Short card" href="/docs/a" />
  <LinkCard title="Taller card" description="More detail lines here for uneven height." href="/docs/b" />
  <LinkCard title="Third card" href="/docs/c" />
</CardGrid>

<p>
  Press <Kbd keyName="mod+k" /> to open search, or <Kbd keys="Ctrl+Shift+P" platform="win" /> on Windows.
</p>
```

### Global runtime utilities and plain-text degradation

The package root `starlight-theme-folio` exports the global Toast and smooth folding runtimes:

```ts
import {
  addToast,
  emitToast,
  initGlobalToast,
  getToastEventName,
  initSmoothDetails,
  animateDetailsOpen,
  animateDetailsClose,
  type ToastOptions,
  type ToastColor,
} from "starlight-theme-folio";

addToast({
  title: "Link copied",
  description: "Share it anywhere",
  color: "success",
  timeout: 3600,
});

const details = document.querySelector<HTMLDetailsElement>("details[data-answer]");
if (details) animateDetailsOpen(details);
```

- **Toast**: `ToastOptions` is `{ title: string; description?: string; color?: ToastColor; timeout?: number }`, where `ToastColor` is `"default" | "primary" | "success" | "warning" | "danger"` (default `"default"`). Semantic color is chosen explicitly via `color` with zero Chinese keyword regex guessing. `emitToast` and `addToast` are the same function (`emitToast` also accepts a plain string shortcut). Events travel on the `window` CustomEvent bus `folio-toast:add` (returned by `getToastEventName()`), and `window.__folioToast` is exposed as an imperative handle. Defaults: `5000ms` duration (`1200ms` minimum), at most 5 stacked items, hover/focus pause, pure CSS `scaleX` progress bar, `popover="manual"` Top Layer promotion (with fixed high `z-index` fallback), and re-attachment after `astro:after-swap`.
- **Smooth folding**: `initSmoothDetails()` delegates clicks on `document` for `details[data-answer]`, `details.kit-accordion-item`, and `details.folio-callout`, animating open/close with WAAPI over 280ms (`cubic-bezier(0.22, 1, 0.36, 1)`). It preserves internal `<details>` DOM (answer detection and end-of-page appendix are unaffected), dispatches bubbling `folio:container-reveal` after opening for Mermaid/MindMap/card-grid reflow, animates sibling closes in exclusive accordions (`ul.kit-accordion-exclusive`), and falls back to instant toggling under `prefers-reduced-motion: reduce` or missing WAAPI. `animateDetailsOpen` and `animateDetailsClose` are callable directly.
- **Subpath modules**: additional runtimes are reachable through the package's `./lib/*` export map, such as `starlight-theme-folio/lib/kit/card-grid.ts` (`initCardGrids`, `layoutCardGrid`), `lib/kit/enhance-init.ts` (`initFolioKitEnhancements`, which initializes Toast, smooth details, card grids, and file trees together), `lib/kit/fuse-button.ts`, and `lib/kit/audio-player.ts` (`initAudioPlayers`, `destroyAudioPlayers`, `getAudioElement`).
- **Automatic initialization on content pages**: `components/MarkdownContent.astro` calls `initFolioKitEnhancements()` on load and `astro:page-load`, so standard documentation pages work out of the box. On custom non-prose pages using these components, call the matching `init*` function once yourself (all are idempotent).

Non-web outputs (`/raw/*.md`, `llms.txt` suites, and MCP corpora) degrade the new components automatically via `build/mdx-degrade.ts`:

| Component | Degraded output |
| --- | --- |
| `AudioPlayer` | Markdown list of tracks (title and audio URL links, skipping `data:`/`blob:` inline sources) |
| `LayerCard` | Plain title and body text block identical to `Card` degradation |
| `CopyPrompt` | The `text` string wrapped in a `text` code fence |
| `FuseButton` | Plain `label` text |
| `ButtonGroup` | Recursively degraded child content merged together |
| `FileTree` (classic or with `FileTreeFolder`/`FileTreeFile`) | Indented ASCII branch tree inside a text code block plus collected download/external Markdown links (including extraction codes) |

## Dependencies

- `styles/kit-base.css`, `styles/kit.css`, `styles/kit-buttons.css`, `styles/select-dropdown.css`, `lib/sliding-indicator.ts`, `lib/select-dropdown.ts`, and `lib/kit/*` (including `toast.ts`, `smooth-details.ts`, `card-grid.ts`, `audio-player.ts`, `fuse-button.ts`, `file-tree.ts`, and `code-copy.ts`).
- `FileTree`, `Steps`, and `Tabs` processors depend on HAST utilities (`hast-util-from-html`, `hast-util-to-html`). Client audio and smooth folding rely on the `Audio` element and WAAPI respectively, both with graceful fallbacks.

## Failure modes

- **Missing `.not-content`**: nested headings or list items inherit Starlight's `margin-top: var(--sl-content-gap-y)`, misaligning buttons and pills. Built-in components include this class on their roots; preserve it on custom wrappers.
- **Missing `kit.css`**: components lose card borders and radii if consumers disable automatic stylesheet loading without importing `starlight-theme-folio/styles/kit.css`.
- **AudioPlayer missing source or misdirected control events**: omitting both `src` and `tracks` throws at build time. Dispatching `folio:audio-select` or `folio:audio-seek` on `window` instead of a specific `<figure data-folio-audio>` element is ignored.
- **Cross-origin audio without CORS**: when pre-caching `fetch` fails, playback falls back to direct streaming. Playback still works, but loses the caching progress bar and instant-seek cache benefits.
- **Expecting `FuseButton` to submit natively**: `FuseButton` calls `preventDefault()` on click even with `type="submit"`; run form actions from a `folio:fuse-confirm` listener instead.

## Verification

- Demo page `/examples/components` renders interactive components cleanly across locales, all four theme schemes, and narrow viewports with no dashed link underlines.
- Code block and `CopyPrompt` copy buttons swap icons in place with zero size shift and no floating feedback toast.
- `FuseButton` keeps constant width/height while armed and emits no `folio:fuse-confirm` after Escape or a second click; `AudioPlayer` hides lyrics controls when no lyrics exist and still streams CORS-restricted remote audio.
