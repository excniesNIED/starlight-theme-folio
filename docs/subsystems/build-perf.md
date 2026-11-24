# 构建增强与超大文档优化

> 状态：已定。涵盖 `perf.*` 运行时与样式优化，以及 `build.*` 可选构建链增强（`starlight-theme-folio/build`）。

[English](build-perf.en.md) | 中文

## 职责

- **正文选择器补丁（`perf.prosePatch`）**：将 Starlight 正文中三条近 `O(n²)` 规则替换为等价标签选择器，同时保留 `:not(:where(.not-content *))` 隔离；默认 `"warn"`，显式 `"apply"` 才改写 CSS。
- **屏外渲染跳过（`perf.contentVisibility`）**：仅在 `@media screen` 下对块级公式、表格、引用、代码块、答案块与顶层段落列表启用 `content-visibility: auto`，`@media print` 强制关闭。
- **DOM 与资源减重**：默认 `perf.headingLinks: false` 省去千级标题锚点 SVG；`perf.katexOutput: "html"` 去除每公式 MathML 副本；`perf.imageAttrs: true` 自动注入 `decoding="async"` 与次图起 `loading="lazy"`；图标全量外置为 `?url`。
- **data-store 外置（`build.dataStore`）**：构建期按需绕过 Vite 对超大 `.astro/data-store` 分片的二次打包，降低 RSS 内存峰值。搭配自定义 Content Loader 时，建议仅在 `astro dev` / `astro check` 启用 `deferRender`，生产 `astro build` 保持全量预渲染以复用 `.astro/data-store`。
- **正文内联 SVG 优化（`build.optimizeSvg`）**：在 `astro:build:done` 阶段逐块调用 SVGO 优化正文内联 SVG，强制关闭 `cleanupIds` 与 `removeDesc`，跳过 `<script>` / `<style>` / KaTeX 与 `data-svg-keep`。
- **OG 分享图并行生成（`build.og`）**：在 `astro:build:done` 阶段以 `worker_threads` 渲染 900×473 渐进式 JPEG 分享图。

## 对外契约

```ts
folio({
  perf: {
    prosePatch: "warn",
    contentVisibility: true,
    headingLinks: false,
    katexOutput: "html",
    imageAttrs: true,
  },
  build: {
    dataStore: "auto",
    optimizeSvg: false,
    og: false,
  },
});
```

- 全部与站点内容解耦，不读私有数据、不写死文章数量或阈值，每项均可独立关闭。
- `build.og` 与 `build.optimizeSvg` 的底层依赖（`satori`、`sharp`、`@resvg/resvg-js`、`svgo`）均声明为 optional peer；未安装时输出清晰告警并跳过，绝不阻断主构建。

## 依赖

- 核心零额外依赖（`prosePatch`、`dataStore`）。
- 可选依赖：`svgo`（`build.optimizeSvg`）；`satori`、`sharp`、`@resvg/resvg-js`（`build.og`）。
- `prosePatch` 耦合 Starlight `0.43.x` 的 `.sl-markdown-content` 规则文本，依赖 `peerDependencies: @astrojs/starlight >=0.43.0 <1`。

## 失败模式

- **Starlight 上游规则文本变更**：`prosePatch` 未命中特征选择器时仅告警跳过，不中断构建。
- **SVGO 误删 `id` 或 `<desc>`**：未关闭 `cleanupIds` / `removeDesc` 会破坏 `aria-labelledby` 与图注；实现中硬编码禁用这两项并单块 `try/catch` 兜底。
- **缺少可选依赖**：开启 `build.og` 或 `build.optimizeSvg` 但未安装对应 peer 时，动态导入捕获错误并给出安装提示。

## 验收

- 长文基准页（千级标题）在启用 `perf.prosePatch: "apply"` 后滚动帧中位数 ≤ 60 ms，且逐块布局与未打补丁前 0 px 差异。
- 所有 `build.*` 选项默认关闭时，构建链路无额外副作用且不要求安装 optional peer。
- 长文打印导出 PDF 与正文逐块核对无漏块。
