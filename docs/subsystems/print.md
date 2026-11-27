# 打印导出

> 状态：已定。默认关闭（`print: false`）；开启后由插件通过 `injectRoute` 注入 `/print/[...slug]` 独立打印壳。

[English](print.en.md) | 中文

## 职责

- 为 front matter 声明 `printable: true`（且未设 `contentPassword`、非 `draft`）的文档生成独立 HTML 打印页。
- 屏幕预览同步当前四色主题与中/西文字体偏好，提供字号、段落间距、分栏、三档图片尺寸（紧凑 `compact` / 适中 `auto` / 原宽 `full`）、答案模式与并排组数设置抽屉。
- 导出 PDF（`@media print`）时强制白底黑字，进入打印页与点击打印前自动将 `loading="lazy"` 图片提升为 `loading="eager"` / `decoding="sync"` 并等待解码（8s 超时保护 + 防重入加载态），彻底消除 PDF 空白图片；关闭 `content-visibility`、单栏使用 `column-count: auto`、表格全宽 `border-collapse`、拆分标题/答案 `break-after: avoid` 与 `break-inside: auto` 避免跨页大块空白、复用 `callout.css` / `mathml.css`、隐藏 Mermaid 工具条并修正 Steps 双序号。

## 对外契约

- **入口与路由**：`print: true` 时注入 `/print/[...slug]`，并在 `PageTitle` 显示打印按钮；非打印页永不拦截浏览器默认 `Ctrl+P`。
- **路由冲突检测**：配置期扫描站点 `src/pages/print*`，若已存在同名路由直接抛错中止，不静默覆盖。
- **共享存储键**：打印壳独立于 Starlight 布局，但与主站读取同一组 `localStorage` 键：`folio-theme`、`folio-font-cjk`、`folio-font-latin`、`folio-reader-font`、`folio-reader-gap`、`folio-answers-default`、`folio-print-auto-mcq`、`folio-print-table-pairs`、`folio-print-img-size`（另支持 URL `?img=compact|auto|full` 覆盖）。
- **双语支持**：独立路由不依赖 Starlight 页面上下文，依据文档路径前缀解析 locale 并加载对应 `en` / `zh-CN` 词条。
- **样式自给**：`./print.css` 自备 `--sl-font-mono`、圆角、字号与卡片规则，不依赖 Starlight 运行时样式。

## 依赖

- `styles/print.css`、`routes/print.astro`、`print/index.ts`、`lib/fonts.ts`、`lib/reader-prefs.ts`、`i18n/index.ts`。
- 站点需在 `content.config.ts` 接入 `folioSchema` 以保留 `printable` 字段。

## 失败模式

- **漏接 `folioSchema`**：`printable: true` 被剥离，导致 `/print/...` 零路由生成。
- **屏外内容缺漏**：若在 `@media print` 未重置 `content-visibility: visible`，长文后半段会在 PDF 中丢失。
- **加密页误暴露**：`getStaticPaths` 必须排除声明了 `contentPassword` 的页面。

## 验收

- 开启 `print: true` 后，标记 `printable: true` 的页面可打开 `/print/...`，屏幕预览与主站主题、选中字体一致。
- 打印预览下页面呈白底黑字，长文无漏块，答案汇总与多列分表排版整齐。
- 在 `src/pages/print/` 手建同名文件时，构建阶段给出明确冲突报错。
