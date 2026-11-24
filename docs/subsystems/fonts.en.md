# Font switching

> Status: finalized. Implementation lives in `lib/fonts.ts`, `lib/font-loader.ts`, `styles/fonts.css`, the `ReaderPrefs` font controls, and the dedicated print typography layer.

English | [中文](fonts.md)

## Responsibility

- Offer independent Chinese and Western choices isolated by strict `unicode-range` descriptors; the controls live in the "Fonts" group of the reader settings panel.
- Support both local `.woff2` faces and on-demand sliced WebFont `stylesheet` URLs (`cn-font-split`); default system stacks cost zero bytes and trigger zero external requests.
- The print shell consumes the same preferences and derives four dedicated print roles (`--folio-print-font-{body,heading,ui,mono}`).

## Options

- `fonts.default`: `{ cjk, latin }`, the first-visit choice.
- `fonts.cjk` / `fonts.latin`: arrays of `{ id, label, stack, family?, woff2?, stylesheet?, fallbackStack?, unicodeRange? }`.
- Every custom WebFont `family` must supply valid `.woff2` files or a `stylesheet` URL, or startup fails immediately; system-only stacks may omit both.
- `label` comes from `translations` or the config, never hardcoded in a component.

## Stack rule

- `--sl-font: var(--folio-font-latin), var(--folio-font-cjk), generic fallback`.
- Code and kbd use `--folio-font-mono` and ignore the Western choice.
- Mixed text: Latin glyphs come from the Western stack, Han characters fall back to the Chinese stack, and punctuation follows the language it belongs to.

## State

- `html[data-folio-font-cjk]` / `[data-folio-font-latin]` record the active ids.
- Storage keys `folio-font-cjk` / `folio-font-latin`; navigation and the print shell both read them.
- An invalid id falls back to `default` without error and without silently swapping families.

## Loading

- `@font-face` always uses `font-display: swap` with optional `unicode-range` slices.
- System stacks make no requests; bundled faces are fetched only when selected.
- Preload the Latin mono face only; never preload CJK slices.
- Slices follow GB2312 plus common punctuation, capping each family at 4–6 MB.

## Licensing

- LXGW Neo ZhiSong & LXGW Neo XiHei: IPA Font License 1.0; subsetting counts as modification and must be noted in `THIRD-PARTY-LICENSES.md`.
- LXGW WenKai: SIL OFL 1.1 with reserved font names and a web-subsetting additional permission.
- Maple Mono NL / CN: SIL OFL 1.1.

## Acceptance

- Cycle all six Chinese (Heiti, Songti, LXGW WenKai, LXGW Neo ZhiSong, LXGW Neo XiHei, Maple CN) and three Western (Monospace, Sans-serif, Serif) choices; defaults land on Heiti + Monospace without eagerly writing storage; body, headings, code, and print stay consistent.
- Switching causes no visible CLS; a missing bundled face logs an explicit error.
- With all bundled faces disabled, the build output contains no font requests.
