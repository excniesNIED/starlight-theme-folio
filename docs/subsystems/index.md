# 子系统索引

> 每个子系统均单独成文记录职责、对外契约、依赖、失败模式与验收方法；完整配置选项见 [`../reference/options.md`](../reference/options.md)。

[English](index.en.md) | 中文

| 子系统 | 职责 | 文档 | 状态 |
| --- | --- | --- | --- |
| 主题插件 | 装配 `customCss`、组件覆写、路由（含 `/archives`、`/tags`、`/mindmap`）、Schema 与 Markdown 插件 | [`plugin.md`](plugin.md) | 已定 |
| Chrome | Head、Header、Sidebar、BlockToc、PageTitle、Footer、FullscreenShell 与统一水印 | [`chrome.md`](chrome.md) | 已定 |
| ThemeSelect | 四档 accent + system、12 套零 JS 代码高亮主题与阅读设置面板 | [`theme-select.md`](theme-select.md) | 已定 |
| 字体 | 中文 12 档 / 西文 8 档切换，严格码位隔离与按需切片加载 | [`fonts.md`](fonts.md) | 已定 |
| 分类 | 多级分类树、分类路由、分类页与 sidebar 分组 | [`categories.md`](categories.md) | 已定 |
| 搜索 | 独立 `/search` 页、Pagefind UI、递归分类多选筛选 | [`search.md`](search.md) | 已定 |
| 折叠答案 | `data-answer` 契约、顶栏三态按钮、四态默认、平滑折叠与文末汇总 | [`answers.md`](answers.md) | 已定 |
| 打印 | 独立 `/print/...` 打印壳、路由冲突检测、统一水印与白纸黑字导出 | [`print.md`](print.md) | 已定 |
| Markdown | include、高亮、缩写、图片放大、图注公式、Mermaid、统一表格列宽求解、```` ```table ```` / ```` ```prompt ```` 与 ```` ```mindmap ```` 围栏 | [`markdown.md`](markdown.md) | 已定 |
| 组件库 | 37 个 MDX 组件（含 `AudioPlayer`、`FileTree` 结构化节点、`FuseButton`、`CopyPrompt`、`RichTable`、`MindMap`）、全局 Toast 与共享滑动指示器 | [`kit.md`](kit.md) | 已定 |
| 构建与性能 | 超大文档优化（`perf.*`）与可选构建增强（`build.*`） | [`build-perf.md`](build-perf.md) | 已定 |
| SEO 与 GEO | 元信息、JSON-LD、`robots.txt`、`rss.xml`、`/raw/*.md`、`llms.txt` 与 MCP 语料 | [`seo-geo.md`](seo-geo.md) | 已定 |

## 写作要求

- 每个子系统文档包含：职责、对外契约、依赖、失败模式、验收方法。
- 契约变化先改文档，再改代码；两者同一次提交。
- 不写实现细节的流水账，只写别人接手需要的约束。
