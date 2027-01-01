---
"starlight-theme-folio": patch
---

Fix the right-rail BlockToc highlight crash when scrolling back above the first heading. The empty visible range now clears the active highlight and `aria-current` through a shared `clearActiveRange()` instead of indexing `docLinks[-1]`, and stale highlights are cleared when no headings are measurable and on TOC cleanup.