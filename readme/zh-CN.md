<p align="center">
  <img src="./assets/cover.png" alt="Folio 编辑插画风格封面" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <strong>简体中文</strong> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> 面向 Astro Starlight 的纸墨阅读主题与高性能文档框架。四组纸墨配色、隔离加载的中西文字体、零 JS 公式、白纸打印、纯 SVG 思维导图工作台，以及 37 个零框架 MDX 组件。

Folio 站点同时提供十语言界面与 Starlight 插件机制。在线演示：[folio.hxcn.dev](https://folio.hxcn.dev/) ｜ 主题包源码：[packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md)。

## 功能概览

- **四组纸墨配色与 12 套零 JS 代码主题**：灰、绿、米、深四组方案可跟随系统或手动选择，配色切换采用 420ms 可打断扫屏过渡。代码高亮内置 12 套 Shiki 主题，通过 CSS 变量切换而不重绘页面，并提供支持纯文本与带格式 Word/RTF 输出的分裂复制按钮。
- **隔离字体、阅读设置与零 JS 公式**：12 种中文字体与 8 种西文字体按 `unicode-range` 隔离加载，并为日语、韩语和繁体中文提供系统字体回退。读者可以调整栏位、正文宽度、字号、间距与三态表格；公式在构建期编译为原生 MathML，随包附带数学字体，客户端不加载 KaTeX 脚本。
- **分类树、检索、归档与标签**：分类最多支持三级，带构建期未分类拦截、`categories.groups` 多板块分组和 `links` 快捷入口。独立 `/search` 页基于 Pagefind 1.6，索引按语言隔离，支持递归分类筛选与旧结果防覆盖；`/archives` 与 `/tags` 按需开启且严格按语言隔离。
- **折叠答案、白纸打印与统一水印**：`<details data-answer>` 默认折叠，可由顶栏开关展开，并在文末生成汇总表。按需开启的 `/print/...` 独立打印壳以黑字白纸输出全宽表格与三档图幅，并与思维导图预览和导出共用一套可配置水印。
- **纯 SVG 思维导图引擎**：14 种布局可通过 ```` ```mindmap ```` 围栏或 `<MindMap />` 直接渲染，按需开启的 `/mindmap` 全屏工作台支持编辑以及导入导出 JSON、Markdown、XMind、FreeMind、OPML、Mermaid、Draw.io、SVG、PNG、JPG、PDF 与离线交互 HTML，并内嵌字体与水印。
- **37 个零框架 Kit 组件**：`AudioPlayer`、带结构化目录与文件节点的 `FileTree`、支持倒计时撤销的 `FuseButton`、`ButtonGroup`、`CopyPrompt`、`RichTable`、`Tabs`、`Callout` 等组件可在 MDX 中直接导入并自由嵌套。GFM、`RichTable` 与 ```` ```table ```` DSL 共用同一个列宽求解器，所有组件在 `/raw`、`llms.txt` 与 MCP 语料中都会降级为纯 Markdown。
- **十语言界面**：内置界面字典覆盖英语、简体中文、繁体中文、法语、西班牙语、葡萄牙语、俄语、德语、日语和韩语（每套 223 个键且占位符一致）。组件覆盖、全屏壳以及 `/search`、`/categories` 等路由都读取同一组文案表。
- **SEO、GEO、MCP 与性能开关**：默认开启 OG 元数据、JSON-LD、`/robots.txt` 和 `/rss.xml`；原始 Markdown 镜像、标题区“问问 AI”分裂菜单、`llms.txt` 导出与可选 `/mcp` 工具按需开启。`perf.*` 与 `compat.*` 开关调节渲染开销与旧浏览器回退，可选的 Umami 统计只在进入页面时拉取一次，不做后台轮询。

## 快速开始

在 Starlight 项目中从 npm 安装主题包：

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

把 Folio 挂载到 Starlight 的 `plugins` 数组中（Folio 是 Starlight 插件，不是 Astro 顶层集成）：

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio()],
    }),
  ],
});
```

扩展文档集合 schema，保留 Folio 的 front matter 字段：

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { folioSchema } from "starlight-theme-folio/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: folioSchema }),
  }),
};
```

## 包导出

- `starlight-theme-folio`：Starlight 插件默认导出与共享运行时辅助函数。
- `starlight-theme-folio/schema`：用于 Starlight 文档集合的 `folioSchema` front matter 扩展。
- `starlight-theme-folio/kit`：从一个桶文件导出全部 37 个 MDX 组件。
- `starlight-theme-folio/i18n`：十套语言文案表，以及 `folioT` 和 `getFolioLabels` 辅助函数。
- `starlight-theme-folio/categories` 与 `starlight-theme-folio/locale`：自定义页面使用的分类树与语言解析辅助函数。
- `starlight-theme-folio/print` 与 `starlight-theme-folio/print.css`：独立白纸打印壳的导出。
- `starlight-theme-folio/build`：OG 图片、`llms.txt`、MCP 语料、SVG 优化与 CSS 兼容构建辅助函数。

## 仓库结构

```text
.
├── packages/starlight-theme-folio/  # Publishable theme package (plugin, Kit, routes, styles, i18n)
├── src/                             # Ten-locale demo site content, config, and components
├── readme/                          # Translated README files and shared cover artwork
├── docs/                            # Contributor docs (Chinese primary with English mirrors)
├── scripts/                         # Pairing, typography, icon, select, and description gates
├── tests/                           # Node test files for pure logic modules
└── .changeset/                      # Changesets release entries for the theme package
```

## 文档与链接

- 在线演示站：[https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- 安装指南：[docs/user/installation.md](../docs/user/installation.md)
- 配置指南：[docs/user/configuration.md](../docs/user/configuration.md)
- 选项参考：[docs/reference/options.md](../docs/reference/options.md)
- CSS 变量令牌：[docs/reference/tokens.md](../docs/reference/tokens.md)
- 子系统契约：[docs/subsystems/index.md](../docs/subsystems/index.md)
- MCP 部署指南：[docs/user/mcp-deployment.md](../docs/user/mcp-deployment.md)
- 贡献与发布流程：[CONTRIBUTING.md](../CONTRIBUTING.md)

## 状态与发布

- 主题包位于 `packages/starlight-theme-folio/`，版本为 `0.1.0`，正在为首次发布到 npm 做准备。
- 发布通过 Changesets（`.changeset/`）和 `.github/workflows/release.yml`（手动 `workflow_dispatch` 触发）执行。`main` 是主题发布的源分支，`demo` 托管十语言演示站。
- 可选构建 peer 依赖（`satori`、`@resvg/resvg-js`、`sharp`、`svgo`）与可选 MCP 服务 peer（`@modelcontextprotocol/server`）只在启用对应功能时才需要安装。

## 许可证

采用 [MIT 许可证](../LICENSE)发布。第三方资产的声明与许可证列在 [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md) 中。
