---
title: Asides & Callouts
description: Semantic note, tip, caution, and danger asides calibrated across all four color schemes.
pubDatetime: 2026-11-25T00:00:00Z
tags: [asides, callouts]
---

:::note
Standard **note** callouts highlight contextual architecture notes and default behavior.
:::

:::tip[Reading comfort]
Switch between **Gray**, **Green**, **Cream**, and **Dark** in the header palette menu to see how callout tint surfaces stay balanced across every scheme.
:::

:::caution[Schema required]
Attach `folioSchema` via `docsSchema({ extend: folioSchema })` in `src/content.config.ts` if you use `cover`, `printable`, `tocCompact`, or `contentPassword`.
:::

:::danger[Route conflicts]
Enabling `print: true` or `search: "page"` checks `src/pages/` at startup and throws if a colliding route already exists.
:::
