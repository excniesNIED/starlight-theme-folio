# Font switching

> Status: finalized. Implementation lives in `lib/fonts.ts`, `lib/font-loader.ts`, `styles/fonts.css`, the generated `virtual:starlight-theme-folio/fonts.css`, the ReaderPrefs font dropdowns, and the dedicated print typography layer. The built-in registry now has 12 CJK and 8 Latin choices while defaults stay Heiti + Monospace.

English | [中文](fonts.md)

## Responsibility

- Offer independent CJK and Latin choices combined into the body stack via `unicode-range` isolation and `--folio-font-latin` placed first; controls live in the Fonts section of ReaderPrefs (one `<SelectDropdown>` each for Chinese and Western fonts).
- Support three resource kinds: pure system stacks, `.woff2` faces declared in generated CSS (local paths or remote `.woff2` URLs), and on-demand sliced WebFont `stylesheet` URLs (`cn-font-split` `result.css` on zeoseven FontsAPI). Default `hei` is a zero-byte system stack and default `mono` uses the bundled local Maple Mono WOFF2.
- Built-in CJK presets expand from the earlier 6 entries to **12** (adding system-only `kai` and `fangsong`, plus four zeoseven remote presets `smiley`, `sarasa`, `siyuanhei`, and `siyuansong`); Latin presets expand from 3 to **8** (adding `inter`, `geist`, `jetbrains`, `firamono`, and `sourceserif`).
- Every newly added remote preset references zeoseven FontsAPI URLs only — **font binaries are never bundled in the npm tarball** and zeoseven receives requests only after a reader selects that font. The print shell reads the same preferences and derives four dedicated roles (`--folio-print-font-{body,heading,ui,mono}`).

## Options and resolution

- `fonts.default`: `{ cjk?, latin? }` selects first-visit default ids, falling back to constants `DEFAULT_FONT_CJK_ID = "hei"` and `DEFAULT_FONT_LATIN_ID = "mono"`. If a configured default id is absent from its resolved array, resolution falls back to `"hei"`/`"mono"` when present in that array, otherwise to the array's first entry.
- `fonts.cjk` / `fonts.latin`: `FontChoice[]` arrays. `FontChoice` fields:
  - Required: `id`, `label`, and `stack` (complete CSS `font-family` list string assigned to `--folio-font-cjk` or `--folio-font-latin`).
  - Optional: `translations?: Record<string, string>` (localized labels such as `{ "zh-CN": "黑体" }`, resolved by `resolveFontLabel(entry, lang)`), `family?: string` (primary WebFont family used for `@font-face` and `document.fonts.load()` checks), `woff2?: string | string[]` (local or remote `.woff2` paths/URLs), `stylesheet?: string` (single sliced WebFont CSS URL, e.g. `result.css`), `fallbackStack?: string`, `weight?: string` (`font-weight` for custom `woff2` `@font-face` rules, defaulting to `"400 700"`), and `unicodeRange?: string`.
- **Wholesale replacement, not merging**: `resolveFontsConfig` replaces `DEFAULT_CJK_FONTS`/`DEFAULT_LATIN_FONTS` with `user.cjk`/`user.latin` whenever the user array is non-empty; only an omitted or empty array uses the full built-in list. Sites adding one custom font while wanting to keep built-in choices must include the built-in entries they want to retain in the array, and pick `fonts.default` among ids present in their array.
- **Startup resource validation** (`validateFontResourceIntegrity`):
  - Every `woff2` entry (string or array element), after stripping `?query` and `#hash`, must end in `.woff2` or resolution throws. Remote `https://` `.woff2` URLs pass because validation checks the URL path suffix.
  - `stylesheet`, when provided, must trim to an `http(s)://` URL or a `/`-rooted path.
  - Any entry declaring `family` outside the three built-in Latin family names (`Folio Latin Serif`, `Folio Latin Sans`, `Folio Maple Mono`) must supply at least one of `woff2` or `stylesheet`, or startup fails immediately. Pure system stacks such as `kai` and `fangsong` simply omit `family`, `woff2`, and `stylesheet`.
- Labels come from `translations` or `FontChoice.label` and are resolved by locale in ReaderPrefs, never hardcoded in components.

## Default font registry

Default constants remain `DEFAULT_FONT_CJK_ID = "hei"` and `DEFAULT_FONT_LATIN_ID = "mono"`, with `localStorage` key constants `FONT_CJK_KEY = "folio-font-cjk"` and `FONT_LATIN_KEY = "folio-font-latin"`.

### 12 CJK choices

`DEFAULT_CJK_FONTS` in exact order (4 system stacks first, then 8 remote sliced stylesheets):

| `id` | English `label` | Chinese `zh-CN` label | `family` | Resource URL, weight, and notes |
| --- | --- | --- | --- | --- |
| `hei` | `Heiti (System)` | `黑体` | omitted | Pure system stack (`PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `Noto Sans CJK SC`, `Source Han Sans SC`, `WenQuanYi Micro Hei`, `sans-serif`), zero remote requests |
| `song` | `Songti (System)` | `宋体` | omitted | Pure system serif stack (`Songti SC`, `SimSun`, `STSong`, `Noto Serif CJK SC`, `Source Han Serif SC`, etc.) |
| `kai` | `Kaiti (System)` | `楷体` | **omitted (no `family`)** | **System-only Kaiti stack** (`Kaiti SC`, `KaiTi`, `STKaiti`, `AR PL UKai CN`, `Noto Serif CJK SC`, etc.); no `family`, `stylesheet`, or `woff2`, so zero remote font requests |
| `fangsong` | `FangSong (System)` | `仿宋` | **omitted (no `family`)** | **System-only FangSong stack** (`FangSong`, `STFangsong`, `FangSong_GB2312`, `Noto Serif CJK SC`, etc.), likewise no `family` or remote resource fields |
| `smiley` (new) | `Smiley Sans` | `得意黑` | `Smiley Sans Oblique` | `stylesheet: "https://fontsapi.zeoseven.com/92/main/result.css"`; `fallbackStack` falls back to a system heiti stack |
| `wen-kai` | `LXGW WenKai` | `霞鹜文楷` | `LXGW WenKai` | `stylesheet: "https://fontsapi.zeoseven.com/292/main/result.css"`; `fallbackStack` falls back to a system kaiti stack |
| `sarasa` (new) | `Sarasa Gothic SC` | `更纱黑体` | `Sarasa Gothic SC` | `stylesheet: "https://fontsapi.zeoseven.com/161/main/result.css"`; `fallbackStack` falls back to a system heiti stack |
| `siyuanhei` (new) | `Noto Sans CJK` | `思源黑体` | `Noto Sans CJK` | `stylesheet: "https://fontsapi.zeoseven.com/69/main/result.css"`; config `weight: "250 900"`, `fallbackStack` falls back to Noto/Source Han system sans |
| `siyuansong` (new) | `Noto Serif CJK` | `思源宋体` | `Noto Serif CJK` | `stylesheet: "https://fontsapi.zeoseven.com/285/main/result.css"`; `fallbackStack` falls back to system Source Han/Songti serif |
| `zhi-song` | `LXGW Neo ZhiSong` | `霞鹜新致宋` | `LXGW Neo ZhiSong` | `stylesheet: "https://fontsapi.zeoseven.com/22/main/result.css"`; `fallbackStack` falls back to a system songti stack |
| `xi-hei` | `LXGW Neo XiHei` | `霞鹜新晰黑` | `LXGW Neo XiHei` | `stylesheet: "https://fontsapi.zeoseven.com/19/main/result.css"`; `fallbackStack` falls back to a system heiti stack |
| `maple-cn` | `Maple CN` | `Maple CN` | `Maple Mono NF CN` | `stylesheet: "https://fontsapi.zeoseven.com/442/main/result.css"`; its `family` is `"Maple Mono NF CN"`, distinct from local Latin `"Folio Maple Mono"` |

For `stylesheet` entries, `weight` never emits an extra `@font-face` rule — the remote `result.css` carries its own `@font-face` declarations (`siyuanhei`'s `"250 900"` documents its upstream variable weight range). `buildFontsCss` emits `:root[data-folio-font-cjk="<id>"] { --folio-font-cjk: <stack> }` for every CJK entry.

### 8 Latin choices

`DEFAULT_LATIN_FONTS` in exact order: three built-in local/system-mapped families plus five remote choices:

| `id` | English `label` | Chinese label (`zh-CN`) | Loading resource (exact URL) | `weight` and fallback stack |
| --- | --- | --- | --- | --- |
| `mono` (default) | `Monospace` | `等宽` | Built-in `family: "Folio Maple Mono"`; `styles/fonts.css` provides bundled local WOFF2 (Regular and Bold) | `400` and `700` in `styles/fonts.css`; `unicodeRange` is `LATIN_UNICODE_RANGE` |
| `sans` | `Sans-serif` | `无衬线` | Built-in `family: "Folio Latin Sans"`; `styles/fonts.css` maps local OS fonts via `src: local("Inter"), local("Helvetica Neue"), ...` with no download | `local()` rules declare `400` and `700` (normal and italic); default `LATIN_UNICODE_RANGE` |
| `serif` | `Serif` | `衬线` | Built-in `family: "Folio Latin Serif"`; `src: local("Georgia"), local("Times New Roman"), ...` local mapping | `local()` rules declare `400` and `700` (normal and italic); default `LATIN_UNICODE_RANGE` |
| `inter` (new) | `Inter` | `Inter` (no `translations`, shared `label`) | `stylesheet: "https://fontsapi.zeoseven.com/gh/main/result.css"` | `weight: "100 900"`, `fallbackStack: '"Folio Latin Sans"'` |
| `geist` (new) | `Geist` | `Geist` (same) | `woff2: "https://fontsapi.zeoseven.com/469/main.woff2"` | `weight: "100 900"`, `fallbackStack: '"Folio Latin Sans"'` |
| `jetbrains` (new) | `JetBrains Mono` | `JetBrains Mono` (same) | `woff2: "https://fontsapi.zeoseven.com/hk/main.woff2"` | `weight: "100 800"`, `fallbackStack: '"Folio Maple Mono"'` |
| `firamono` (new) | `Fira Mono` | `Fira Mono` (same) | `woff2: "https://fontsapi.zeoseven.com/2325/main.woff2"` | `weight: "400"` static single weight, `fallbackStack: '"Folio Maple Mono"'` |
| `sourceserif` (new) | `Source Serif` | `Source Serif` (same) | `woff2: "https://fontsapi.zeoseven.com/2421/main.woff2"` | `weight: "200 900"`, `fallbackStack: '"Folio Latin Serif"'` |

Exact remote Latin resource contracts:

- **Inter must use its sliced `result.css`**: keep `inter` at `https://fontsapi.zeoseven.com/gh/main/result.css` and **never point it to `https://fontsapi.zeoseven.com/gh/main.woff2`**, which returns 404 on zeoseven FontsAPI (`gh` is a `cn-font-split` package, not a single-file WOFF2 package). The other four new Latin choices (`469`, `hk`, `2325`, `2421`) are direct `.woff2` files.
- For Latin entries with `woff2`, `buildFontsCss` emits `@font-face` with `src: url("<url>") format("woff2")`, `font-display: swap`, `font-weight: <entry.weight>`, and `unicode-range: <entry.unicodeRange ?? LATIN_UNICODE_RANGE>`. Although those four remote `.woff2` URLs appear in the generated virtual CSS text, browsers download the font binaries only when the active stack actually uses their `font-family`.
- `firamono` deliberately sets `weight: "400"` rather than a range: it points to a static Fira Mono weight file, so `font-weight: 400` lets browsers synthesize bold on demand under normal static-font synthesis instead of treating it as a multi-weight variable face.
- None of the five remote Latin entries overrides `unicodeRange`, so all inherit `LATIN_UNICODE_RANGE` and never claim Han codepoints. Their `fallbackStack` values fall back to local `"Folio Latin Sans"`, `"Folio Maple Mono"`, or `"Folio Latin Serif"`.

## Stack composition rules

- Body `--sl-font` is `var(--folio-font-latin), var(--folio-font-cjk), "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`: the Latin stack comes **before** the CJK stack, so Han characters and CJK punctuation missed by the Latin `unicode-range` fall into `--folio-font-cjk`.
- `LATIN_UNICODE_RANGE` is `U+0000-00FF, U+0100-024F, U+02B0-02FF, U+1E00-1EFF, U+20AC, U+2122, U+2190-21FF`, deliberately excluding general punctuation `U+2000-206F` (keeping curly CJK quotes off Latin faces) while retaining Euro, trademark, and arrow ranges.
- The three built-in Latin `stack` strings contain only their built-in family name (for example `mono.stack` is `"Folio Maple Mono"`), so Han characters cleanly fall through to `--folio-font-cjk`. Custom Latin stacks such as `"Inter"` also miss Han glyphs and fall through to the second `--folio-font-cjk` stack.
- **Code font policy is unchanged**: in `styles/fonts.css`, `--folio-font-mono` remains fixed to a stack starting with `"Folio Maple Mono"` (then `ui-monospace`, Menlo, Consolas, and CJK sans fallbacks), `--sl-font-mono: var(--folio-font-mono)`, and `code, pre, kbd, samp` all use `font-family: var(--folio-font-mono)`. Changing the reading Latin font (for example to Inter or Source Serif) **never changes code or kbd fonts**. Print's `--folio-print-font-mono` is likewise `var(--folio-font-mono, "Folio Maple Mono", ...)`, feeding `--sl-font-mono` and Expressive Code variables, so print code also stays on Maple Mono.
- Print roles: `--folio-print-font-body` combines `--folio-font-latin` and `--folio-font-cjk`, `--folio-print-font-heading` equals body, and `--folio-print-font-ui` combines `"Folio Latin Sans"` with `--folio-font-cjk` to keep UI controls legible.

## State

- `html[data-folio-font-cjk]` and `html[data-folio-font-latin]` record the active font ids. `html[data-folio-default-cjk]`, `[data-folio-default-latin]`, `[data-folio-valid-cjk]`, and `[data-folio-valid-latin]` are written by the pre-paint bootstrap script for runtime validation.
- `localStorage` keys are `"folio-font-cjk"` and `"folio-font-latin"` (`FONT_CJK_KEY` and `FONT_LATIN_KEY`). Reloads, cross-page navigations, and the print shell all read them. Invalid ids are sanitized by `sanitizeFontId` back to the manifest default without throwing, and the root attribute is corrected to the valid fallback id.
- First visits on defaults do not eagerly write font choices to storage: `applyAll` only sets `<html>` attributes, and `localStorage` receives font values only when the reader actively changes them via `setPref`.

## On-demand loading and fallback

Default (`hei` + `mono`) first visits make **zero requests to `fontsapi.zeoseven.com`** (the browser only fetches the same-origin preloaded Maple Mono Regular WOFF2). The remote font loading pipeline works in four parts:

1. **Attribute rules first**: `virtual:starlight-theme-folio/fonts.css` generated by `buildFontsCss` contains only `@font-face` blocks (for `woff2` entries) and `:root` attribute selectors switching `--folio-font-*`. `stylesheet` entries do not inline `@font-face` there and are never all preloaded into static HTML `<head>`.
2. **Pre-paint script restores saved selections early**: `Head.astro`'s `bootstrapScript` builds `fontCssMap` for entries with `stylesheet`. When `localStorage` holds a remote font id (or the configured default itself is a remote `stylesheet`), `injectFontCss` immediately creates `<link rel="stylesheet" crossorigin="anonymous" media="print" data-folio-font-css="<id>">`, promoting it to `media="all"` and `data-folio-font-loaded="1"` on load. This is non-render-blocking while letting saved fonts start loading before module JS. Remote Latin entries with only `woff2` are not in `fontCssMap`; browsers fetch them lazily through CSS `@font-face` once their root attribute activates the family.
3. **`font-loader.ts` verification and completion**: `ensureActiveFontsLoaded(manifest)` checks both active root font attributes (`lib/font-loader.ts`):
   - System-only choices (neither `stylesheet` nor `woff2`, such as `hei`, `kai`, `fangsong` — and built-in `mono` also takes this branch in the runtime manifest because its local `@font-face` lives in static `styles/fonts.css`) return `true` immediately, clear the failed attribute, make no network request, and skip `document.fonts.load()`.
   - `stylesheet` entries run through `injectNonBlockingStylesheet`: they insert or reuse `<link media="print" crossOrigin="anonymous">` matching `link[data-folio-font-css="<id>"]` (reusing the bootstrap-injected node and attaching load/error listeners if still pending) and deduplicate promises per URL in module-level `loadedStylesheets`. Timeout is `LOAD_TIMEOUT_MS = 8000` ms; on load `media` flips to `all`.
   - When `family` is set, the loader next runs `document.fonts.load('400 16px "<family>"', sample)` to confirm glyphs are actually ready (CJK sample `永和九年中文排版测试`, Latin sample `AaBbCc123`) with an 8-second timeout race. For remote WOFF2-only Latin choices, this `document.fonts.load()` call is what triggers the browser to fetch the remote WOFF2 on demand.
   - **Call sites and triggers**: `Header.astro` calls `syncActiveFonts()` on initial load and `astro:page-load`, on `PREFS_EVENT` when `detail.kind` is `fontCjk`, `fontLatin`, `reset` or `detail` is null, and on `window` `storage` events for `folio-font-cjk`, `folio-font-latin`, or `null` (storage cleared). `lib/print-shell.ts` also calls `ensureActiveFontsLoaded(manifest)` when initializing `/print/...`, so selected remote fonts load and verify in the print shell too.
4. **Explicit failure fallback**: on any failure, `<html>` gets `data-folio-font-failed-cjk="<id>"` or `data-folio-font-failed-latin="<id>"` and logs a `console.warn` naming the font id, family, and stylesheet URL. `buildFontsCss` emits compound selectors for entries with `fallbackStack` (such as `:root[data-folio-font-cjk="smiley"][data-folio-font-failed-cjk="smiley"]`) that switch `--folio-font-*` to `fallbackStack` while failed. A later successful load removes the failure attribute. Failed promises remain cached in `loadedStylesheets` and mark `data-folio-font-loaded="0"` so the page does not retry endlessly in a loop.

**No eager remote requests**: whenever no zeoseven remote font is selected (default `hei` + `mono`, or only system Chinese stacks such as `kai`/`fangsong`), the page sends zero CSS or font requests to `fontsapi.zeoseven.com`. Only an active `data-folio-font-*` pointing at a remote-resource entry pulls its `result.css` (and used slices) or its remote `.woff2`; actual slice counts depend on the Han codepoints present on the page. None of the newly added remote font binaries is bundled in the npm tarball.

## Licensing

Both the repository-root `THIRD-PARTY-LICENSES.md` and `packages/starlight-theme-folio/THIRD-PARTY-LICENSES.md` record font provenance, licenses, and redistribution duties:

- **Bundled fonts**: Maple Mono NL (`Folio Maple Mono`) is SIL OFL 1.1, shipped with Regular/Bold WOFF2 files and `LICENSE.txt` (do not sell the font alone; rename before altering glyphs). Latin `sans` and `serif` only reference local OS `local()` fonts and distribute no third-party font files.
- **LXGW families**: LXGW Neo ZhiSong (`zhi-song`) and LXGW Neo XiHei (`xi-hei`) are **IPA Font License 1.0** (also delivered via on-demand zeoseven stylesheets or site-hosted subsets, not bundled font binaries in npm). Subsetting counts as modification and must ship the full IPA 1.0 terms with modification notice. LXGW WenKai (`wen-kai`) is **SIL OFL 1.1** with Reserved Font Name and web-subsetting addendum (self-hosted subsets must ship `OFL.txt`).
- **Maple CN** (`maple-cn`, remote `"Maple Mono NF CN"`): SIL OFL 1.1 (recorded separately from the bundled Maple Mono NL license entry).
- **New zeoseven remote fonts**: Smiley Sans, Sarasa Gothic SC, Noto Sans CJK (Source Han Sans), Noto Serif CJK (Source Han Serif), Inter, Geist, JetBrains Mono, Fira Mono, and Source Serif are all registered under **SIL OFL 1.1**, marked as loaded exclusively via external `stylesheet` or remote `.woff2` URLs on demand and never bundled as font binaries in the npm tarball. Sites that download and self-host these fonts or subsets must include the upstream `OFL.txt` and respect Reserved Font Name requirements for modified fonts.

## Acceptance

- Default first visit sets `data-folio-font-cjk="hei"` and `data-folio-font-latin="mono"` on `<html>` without writing font keys into `localStorage`, makes zero requests to `fontsapi.zeoseven.com`, and fetches only same-origin Maple Mono WOFF2.
- Switching through all 12 CJK and 8 Latin options matches the table ids and attribute selectors: system stacks (`hei`, `song`, `kai`, `fangsong`) make no remote requests; zeoseven `stylesheet` or remote `.woff2` fonts fetch only once selected. Switching away keeps already-cached stylesheets in `<head>` but immediately swaps the CSS variable stack.
- `inter` requests `https://fontsapi.zeoseven.com/gh/main/result.css` (HTTP 200) and never requests the 404 `/gh/main.woff2`. `geist`, `jetbrains`, and `sourceserif` load their variable WOFF2 ranges cleanly, while `firamono` loads `font-weight: 400` statically and renders bold text via bold synthesis.
- Regardless of selected CJK or Latin font, computed `font-family` on `<pre>` blocks, inline `<code>`, and `<kbd>` still starts with `"Folio Maple Mono"`. In mixed text, Han characters stay in the CJK stack and CJK curly quotes are not captured by Latin faces, with no visible CLS.
- Custom configs with non-`.woff2` paths, invalid `stylesheet` schemes, or custom `family` without `woff2`/`stylesheet` throw at startup. Non-empty `fonts.cjk`/`fonts.latin` arrays replace the defaults wholesale and `fonts.default` resolves against ids present in those arrays.
- Blocking a remote font URL or returning errors triggers an explicit `[starlight-theme-folio]` `console.warn` (after timeout or failure), sets the matching `data-folio-font-failed-*` attribute, and falls back to `fallbackStack` on screen and in `/print/...` until a later load succeeds.
