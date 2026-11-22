# Translation rules

> The pairing contract is in [`README.en.md`](README.en.md); terminology follows [`terminology.en.md`](terminology.en.md).

English | [中文](translation-rules.md)

## 1. Structure

- Heading depth and order map one to one; never merge or split sections.
- List types (ordered or unordered), item counts, and table dimensions stay identical.
- Block structures such as blockquotes, asides, and `<details>` mirror each other.

## 2. Do not translate

- Fenced and inline code, commands, paths, package names, option names, CSS variable names.
- Link targets keep their original path; only language-switcher links change suffix.
- Proper nouns keep their official spelling: Astro, Starlight, GitHub, npm, Bun, MIT, OFL.

## 3. Tone

- Chinese: declarative, short sentences, verb-first; avoid stacked "we" and marketing adjectives.
- English: imperative or simple present; avoid "simply", "just", "obviously".
- Neither side opens with "this document will…".

## 4. Numbers, units, punctuation

- Chinese: spaces between Chinese and Latin text and between Chinese and digits; a space between digits and units (`10 Gbps`) but not for degrees or percentages (`90°`, `15%`); full-width Chinese quotes.
- English: half-width punctuation; keep the space between digits and units.
- Both sides keep code-like values verbatim: `24px`, `0.75`, `3/1`.

## 5. Change flow

1. Edit the Chinese source.
2. Update the English mirror with the same structure.
3. Run `node scripts/i18n-check.mjs --write` to regenerate records.
4. Run `--check` and confirm it passes.
5. Commit all three files together.

## 6. Common mistakes

- Editing one side and leaving the other stale: the gate cannot detect semantic drift, so read both before committing.
- Translating example commands: commands stay byte-identical.
- Leaving Chinese full-width punctuation in English prose: English uses half-width only.
