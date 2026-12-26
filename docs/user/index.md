# 用户文档

> 面向使用主题的人。开发与实现见 [`../develop/index.md`](../develop/index.md)。

[English](index.en.md) | 中文

## 这是什么

`starlight-theme-folio` 是兼具纸与墨长文阅读体验与超大文档工程能力的 Starlight 文档框架：四档纸墨配色、12 套零 JS Shiki 代码高亮主题、独立阅读与 12 中 8 西字体设置、零 JS 原生 MathML 公式、纯 SVG 思维导图工作台、统一可配置水印、Pagefind 1.6 分类检索、折叠答案、白纸打印、SEO/GEO/MCP（含可选 SSR `/mcp` 端点）与 37 个零框架 MDX 组件。

## 当前状态

主题包源码已在 `packages/starlight-theme-folio/` 提取完成，npm 正式发布暂缓（发布流程见 [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md)）；演示站位于 `demo` 分支。完整选项见 [`../reference/options.md`](../reference/options.md)，各子系统契约见 [`../subsystems/index.md`](../subsystems/index.md)。

## 阅读顺序

1. [`installation.md`](installation.md)：装包与内容集合接线。
2. [`configuration.md`](configuration.md)：最小配置、多语言、构建增强开关。
3. [`mcp-deployment.md`](mcp-deployment.md)：自建 `/mcp` 端点（12 种主流托管平台对比与代码模板）及 Agent 接入指南。
4. [`../reference/options.md`](../reference/options.md)：全部选项与默认值。
5. [`../reference/tokens.md`](../reference/tokens.md)：CSS 变量、`data-*` 与 localStorage 键。

## 获取帮助

- 提 issue 前先查 [`installation.md`](installation.md)、[`../reference/options.md`](../reference/options.md) 与 [`../subsystems/index.md`](../subsystems/index.md) 各子系统的失败模式章节。
- 报告缺陷请附：Starlight 版本、Astro 版本、复现页面、控制台报错。
