---
title: 变更记录
description: starlight-theme-folio 的版本里程碑与破坏性变更记录。
pagefind: false
---

## 0.1.0（未发布）

完成 `starlight-theme-folio` 独立主题包的首次提取：

- **四档配色与跟随系统**：灰、绿、米、深四套纸墨色阶，定制 `ThemeSelect` 下拉菜单与对角线 View Transition 过渡。
- **阅读设置面板**：栏位可见性、正文宽度回收、页头区域开关、字号与段落间距滑块，以及独立的中西文 WOFF2 字体切换。
- **框架与导航**：可配置顶栏导航、移动端单行目录胶囊、滚动路径零回流桌面 `BlockToc`（支持 `tocCompact`）、侧栏折叠与桌面原生 popover 抽屉。
- **按需子系统**：`<details data-answer>` 顶栏三态开关与文末汇总、独立白纸黑字 `/print/[...slug]` 打印导出、Pagefind 独立 `/search` 页、多级 `/categories` 路由、20 个 MDX 组件、Markdown 插件集与构建优化工具。
- **双语内置**：通过 Starlight 的 `i18n:setup` 钩子注入内置 `en` 与 `zh-CN` 词条。
