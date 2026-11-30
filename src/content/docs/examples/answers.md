---
title: Collapsible Answers
description: Three-state header answer controls, inline reveal, and end-of-page reference appendix.
pubDatetime: 2026-11-26T00:00:00Z
tags: [answers, study]
printable: true
---

Try the **Answers** split button in the top-right header to cycle between **Collapsed**, **Expanded**, and **Hidden**, or switch **Default answers** to **Appendix** inside **Reading settings**.

### Q1. Which `scopedStyleStrategy` does Starlight Folio recommend?

- A. `attribute`
- B. `class`
- C. `where`
- D. `shadow`

<details data-answer>
<summary>Show answer</summary>

**C**. Setting `scopedStyleStrategy: "where"` keeps Astro's scoped rules at zero specificity and avoids injecting per-node attributes across large documents.

</details>

### Q2. Which CSS attribute does Folio write to `<html>` for light vs dark syntax highlighting?

- A. `data-scheme`
- B. `data-mode`
- C. `data-color`
- D. `data-contrast`

<details data-answer>
<summary>Show answer</summary>

**B**. Folio writes both `data-theme` (`gray | green | cream | dark`) and `data-mode` (`light | dark`) so all three light schemes inherit light derived tokens and light Expressive Code palettes.

</details>

### Q3. True or False: Print exports preserve dark-mode background colors in the PDF.

<details data-answer>
<summary>Show answer</summary>

**False**. Screen preview follows the active theme chrome, while `@media print` forces pure white paper (`#ffffff`) and black ink (`#000000`) for PDF export.

</details>
