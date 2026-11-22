# 验证

[English](testing.en.md) | 中文

## 提交前

```bash
bun install
bunx astro build
bunx astro check
bun run lint
bun run format:check
bun run check:docs
```

任一失败即不交付。只改文档时至少跑最后一条。

## 文档改动

1. `bun run i18n:write` 生成配对记录。
2. `bun run check:docs` 必须通过：双语配对、中文排版、答案泄漏三条。
3. 目视对照中英两侧：语义一致、结构一致、代码块逐字相同。

## 构建增强验收

| 开关 | 验收方法 | 通过标准 |
| --- | --- | --- |
| `build.og` | 抽一张产物与设计稿对比 | 尺寸 900×473，标题两行内，标签单行 |
| `build.prosePerfPatch` | 看构建日志 | 命中即应用；原文缺失只告警，不失败 |
| `build.optimizeSvg` | 优化前后两张大图逐像素比对 | 最大通道差 ≤ 1，且 aria 引用未断 |

## CI（计划）

- 每次 PR：安装、构建、类型检查、lint、format、i18n 门禁。
- 每周：`starlight-latest` 矩阵，装最新 Starlight 构建演示站，提前发现内部耦合失效。
- 构建增强各跑一次开启态，确认默认关闭时无副作用。
