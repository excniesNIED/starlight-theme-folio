# 子系统索引

> 每个子系统在实现阶段单独成文；下面是职责、契约与状态。行为细节未定稿前，以 [`../ROADMAP.md`](../ROADMAP.md) 为准。

[English](index.en.md) | 中文

| 子系统 | 职责 | 入口 | 状态 |
| --- | --- | --- | --- |
| 主题插件 | 装配 `customCss`、组件覆写、路由与 Markdown 插件 | `packages/starlight-theme-folio/index.ts` | 计划 |
| Chrome | Header、Sidebar、顶栏 TOC、Footer | `components/` | 计划 |
| ThemeSelect | 四档 accent + system 下拉 | `components/ThemeSelect.astro` | 计划 |
| 字体 | 中文 / 西文两组切换，woff2 按需加载 | [`fonts.md`](fonts.md) | 计划 |
| 分类 | 多级分类树、分类路由、分类页与 sidebar 分组 | [`categories.md`](categories.md) | 计划 |
| 搜索 | `/search` 页、Pagefind UI、分类筛选 | [`search.md`](search.md) | 计划 |
| 折叠答案 | `data-answer` 契约、三态按钮、文末汇总 | `lib/answers` | 计划 |
| 打印 | 独立打印壳与导出 | `print/` | 计划 |
| Markdown | include、高亮、缩写、图片放大 | `markdown/` | 计划 |
| 组件库 | 20 个 MDX 组件 | `components/kit/` | 计划 |

## 写作要求

- 每个子系统文档包含：职责、对外契约、依赖、失败模式、验收方法。
- 契约变化先改文档，再改代码；两者同一次提交。
- 不写实现细节的流水账，只写别人接手需要的约束。
