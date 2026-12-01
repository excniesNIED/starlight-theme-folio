# 验证

[English](testing.en.md) | 中文

## 提交前

在 `main` 分支执行：

```bash
bun install
bun run check
bun run lint
bun run format:check
bun run check:docs
```

在 `demo` 分支额外执行演示站构建与 Astro 类型检查：

```bash
bunx astro build
bunx astro check
```

任一失败即不交付。只改文档时至少跑 `bun run check:docs`。

## 文档改动

1. `bun run i18n:write` 生成配对记录。
2. `bun run check:docs` 必须通过：双语配对、中文排版、答案泄漏三条。
3. 目视对照中英两侧：语义一致、结构一致、代码块逐字相同。

## 构建增强与超大文档验收

| 开关 | 验收方法 | 通过标准 |
| --- | --- | --- |
| `perf.prosePatch` | 看构建日志与滚动帧基准 | `apply` 命中即替换；未命中仅告警不阻断；58k 节点滚动帧 ≤ 60 ms |
| `perf.katexOutput` / 过渡样式 | 检查公式页与带 `transition:name` 页面产物体积 | KaTeX 仅输出 HTML 时公式页 brotli 体积约降 28%；内联过渡 CSS ≤ 0.2 MB |
| `build.og` | 抽一张产物与设计稿对比 | 尺寸 900×473，标题两行内，标签单行 |
| `build.optimizeSvg` | 优化前后两张大图逐像素比对 | 最大通道差 ≤ 1，且 `aria-labelledby` 与 `<desc>` 未断 |
| `print` | 导出长文 PDF 与正文逐块核对 | 屏幕随主题与字体，PDF 白底黑字无漏块 |

## CI

- 每次 PR：安装、类型检查、lint、format、`check:docs` 与 `check:icons` 门禁。
- 每周：`starlight-latest` 矩阵，装最新 Starlight 构建验证，提前发现内部耦合失效。
- 规划中的 CI 增强：构建后自动扫描非 `/zh` 路由 HTML 是否泄漏未翻译中文字符。
- 发布流程由 Changesets 驱动（当前暂缓发布）。
