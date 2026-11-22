# 开发文档

> 代码强制约定见 [`../../AGENTS.md`](../../AGENTS.md)；目录职责见 [`repo-map.md`](repo-map.md)。

[English](index.en.md) | 中文

## 当前状态

仓库里只有 Astro + Starlight 的最小脚手架：`astro.config.mjs`、`src/content.config.ts`、一篇首页。主题源码、`packages/starlight-theme-folio/` 与演示站内容都还没铺。实施顺序见 [`../ROADMAP.md`](../ROADMAP.md)。

## 工作流

1. 确认改动归属：主题源码 / 演示站 / 文档 / 构建脚本。
2. 改代码，同步补文档三件套（中文 + 英文 + 记录）。
3. 跑 [`testing.md`](testing.md) 的验证门。
4. 按约定式提交，一次提交只做一件事。

## 常用命令

```bash
bun install
bunx astro build
bunx astro check
node scripts/i18n-check.mjs --check
```

`bun run build` 仍是 BrushUp 的站点构建链，尚未改写；验证用 `bunx astro build`。

## 分工边界

- **主题源码**：进 `packages/starlight-theme-folio/`，由插件入口统一装配。
- **演示站**：进 `docs/`，只放自写内容，不放私有文章与截图。
- **文档**：进 `docs/{user,develop,reference,subsystems}`，按 i18n 契约配对。
- **构建脚本**：进 `scripts/`，零依赖优先；新增依赖需在提交说明写理由。
