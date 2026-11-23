# 演示分支计划

> 本文件只在 `demo` 分支维护。主分支计划见 [`ROADMAP.md`](ROADMAP.md)。

[English](DEMO-ROADMAP.en.md) | 中文

## 1. 分支职责

- `demo` 只放演示站：Astro 应用、演示内容、落地页、图标与插画、截图、部署配置。
- 主题源码在 `main` 的 `packages/starlight-theme-folio/`；演示站通过 workspace 依赖消费，不复制、不改主题源码。

## 2. 内容边界

| 允许 | 禁止 |
| --- | --- |
| 演示站配置与路由（`astro.config.*`、`src/pages`、`src/content`） | 主题组件、样式、库代码 |
| 落地页、示例页、变更页 | 从 BrushUp 带入的文章、真题、配图 |
| 演示用图标与插画（§插画） | 打包进 npm 的字体文件（放 main） |
| 截图、部署配置与演示站延迟页脚统计（不进 main） | 密钥、图床凭证、私有站统计 ID |

## 3. 站点结构

- `/`：Hero + 六张核心能力插画卡 + 多标签安装命令。
- `/docs`：loader 直接读仓库 `docs/`，路由一一对应并参与站内检索。
- `/examples`：交互示例与按组件族拆分的五篇 Kit 指南。
- `/use-mcp` 与 `/changelog`：MCP 接入指南与版本变更记录。
- `/zh/**`：中文镜像。

## 4. 与 main 的关系

- 同步方向 `main` → `demo`；主题改动先落 main，再 rebase 到 demo。
- `docs/**` 冲突以 main 为准，演示站不单独改文档。
- 演示站专属问题只在 demo 修，不回灌 main。

## 5. 阶段

| 阶段 | 内容 | 完成判据 |
| --- | --- | --- |
| D0 | 接管 Astro 应用（`astro.config.*`、`src/**`、`public/**`） | `bunx astro build` 通过 |
| D1 | 落地页与四张 feature 插画、Hero、空状态 | 明暗两色视觉达标 |
| D2 | `/examples` 九页 | 每页可交互，打印与字体切换可见 |
| D3 | `/docs` loader、`/changelog`、`/zh` 镜像 | 文档与仓库一致，语言切换正常 |
| D4 | 截图、OG、部署配置（部署暂缓） | 1280×720 明暗各一张 |

## 6. 门禁

- 每次改动跑 `bunx astro build` 与 `bun run check:docs`。
- 截图前逐张检查：不得出现私有文章、真题、站点 Logo。
- 页脚版权、社交链接与延迟 Umami 统计统一通过 `astro.config.mjs` 的 `footer` 选项配置，不覆写 Footer 组件。

## 7. 提交

- 按模块拆分，英文提交信息，与 main 一致。
- scope 用 `demo` / `landing` / `examples` / `docs` / `assets` / `deploy`。
