---
title: 提示框
description: Note、Tip、Caution、Danger 四类语义提示框在四档纸墨配色下的表现。
pubDatetime: 2026-11-25T00:00:00Z
tags: [提示框, callouts]
---

:::note
标准 **note** 提示框用于补充上下文架构说明与默认行为约定。
:::

:::tip[阅读舒适度]
在顶栏配色菜单中切换**灰色**、**护眼绿**、**暖米**与**深色**，观察四类提示框底色与边框如何随主题平滑适配。
:::

:::caution[需要扩展 Schema]
若文档使用 `cover`、`printable`、`tocCompact` 或 `contentPassword`，必须在 `src/content.config.ts` 中通过 `docsSchema({ extend: folioSchema })` 挂载扩展字段。
:::

:::danger[路由冲突保护]
开启 `print: true` 或 `search: "page"` 时，插件会在启动阶段检查 `src/pages/`，若存在同名路由则立即报错而非静默覆盖。
:::
