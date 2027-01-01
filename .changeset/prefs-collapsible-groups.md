---
"starlight-theme-folio": minor
---

Organize the ReaderPrefs popover into four collapsible accordion groups (Layout, Tables, Fonts & code, Answers & print) via the new `PrefsGroup.astro` and `lib/prefs-accordion.ts`. The Fonts group starts collapsed; each summary mirrors the group's current values and flies them into the matching controls on open, sharing the 280ms `DETAILS_MOTION` timeline with `smooth-details.ts`, reversing on rapid re-clicks, and respecting `prefers-reduced-motion`. Group labels are localized across all ten locales.