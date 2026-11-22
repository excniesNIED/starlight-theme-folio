# Font switching

> Status: planned. This page fixes the contract; implementation lands in `fonts.css`, the two dropdowns next to ThemeSelect, and the print shell.

English | [中文](fonts.md)

## Responsibility

- Offer independent Chinese and Western choices that combine into the body stack; the controls live in the "Fonts" group of the palette panel.
- Accept woff2 only; system stacks cost zero bytes and bundled faces load on demand.
- The print shell uses the same preferences as the screen.

## Options

- `fonts.default`: `{ cjk, latin }`, the first-visit choice.
- `fonts.cjk` / `fonts.latin`: arrays of `{ id, label, stack, woff2?, unicodeRange? }`.
- `woff2` must end in `.woff2` or startup fails; omitting it means the system stack only.
- `label` comes from `t()` or the config, never hardcoded in a component.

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

- LXGW Neo ZhiSong: IPA Font License 1.0; subsetting counts as modification and must be noted in `THIRD-PARTY-LICENSES.md`.
- LXGW WenKai: SIL OFL 1.1 with reserved font names and a web-subsetting additional permission.
- Maple Mono NL / CN: SIL OFL 1.1.

## Acceptance

- Cycle all five Chinese and three Western choices; body, headings, code, and print stay consistent.
- Switching causes no visible CLS; a missing bundled face logs an explicit error.
- With all bundled faces disabled, the build output contains no font requests.
