# Answer folding

> Status: finalized. Opt-in via `answers: true`; depends on content following the `<details data-answer>` contract.

English | [中文](answers.md)

## Responsibilities

- Style `<details data-answer>` blocks with consistent borders, radii, chevrons, and hidden states (`./answers.css`).
- Provide a page-local three-state toggle in the Header (collapsed / expanded / hidden) alongside a four-state global default in ReaderPrefs (`expanded | collapsed | end | hidden`).
- Dynamically render `#folio-answers-appendix` in `end` mode, with optional objective-question grouping into multi-column tables.
- Optionally fold question sections under headings when front matter sets `foldQuestionHeadings: true` using `hidden="until-found"`.

## Public contract

### Content contract

```html
<details data-answer>
  <summary>Show explanation</summary>

  Answer content and derivation.
</details>
```

- Collapsible answers must carry the `data-answer` attribute; bare `<details>` blocks are rejected.
- Content pages must not embed manual expand/collapse control bars, and answers must not leak outside the fold.

### Four-state default and three-state header button

| Mode | Stored value | Behaviour |
| --- | --- | --- |
| Expanded | `expanded` | Opens all `<details data-answer>` elements on load |
| Collapsed | `collapsed` | Default; all answer blocks start closed |
| End appendix | `end` | Hides inline answers (`html.answers-hidden`) and builds an end-of-page appendix |
| Hidden | `hidden` | Hides all answer blocks with no appendix |

- The Header button mutates only the current page state and never overwrites `localStorage["folio-answers-default"]`.
- Bulk open/close batches state updates via `isBulkToggling` and `requestAnimationFrame` to prevent per-node reflow storms on huge documents.

## Dependencies

- `styles/answers.css`, `lib/reader-prefs.ts`, `lib/answers-appendix.ts`, and `lib/question-fold.ts`.
- Content gate `scripts/check-answers.mjs`.

## Failure modes

- **Missing `data-answer`**: blocks fall outside Header control and fail `check-answers.mjs`.
- **Printing with `content-visibility`**: off-screen answers would disappear in exported PDFs; `answers.css` restricts `content-visibility: auto` to `@media screen`.

## Verification

- Pages containing `<details data-answer>` display the Header toggle; pages without answers omit it.
- Selecting `end` hides inline answers and appends the appendix; switching back to `expanded` in the Header tears the appendix down cleanly.
- `bun run check:answers` passes with zero errors across docs and examples.
