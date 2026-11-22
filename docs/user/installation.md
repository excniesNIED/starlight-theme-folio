# 安装

[English](installation.en.md) | 中文

## 前提

- Astro 7.x 与 `@astrojs/starlight` 0.43.x 或更高（`<1`）。
- Node 22 及以上；Bun 或 npm 均可。
- 在 `astro.config` 中显式设置 `scopedStyleStrategy: "where"`，确保主题层样式优先级与 Starlight 0.43 一致。

## 安装

包尚未发布。发布前从本仓库本地或 workspace 安装验证：

```bash
bun add ./packages/starlight-theme-folio
```

发布后改为：

```bash
bun add starlight-theme-folio
```

## 内容集合

Starlight 需要 docs 集合。新建或修改 `src/content.config.ts`：

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
};
```

## 接入主题与 schema 扩展

`tocCompact`、`printable`、`copyable`、`cover`、`foldQuestionHeadings`、`contentPassword` 等字段由主题的 `./schema` 提供。未接入时这些字段会被静默剥离：

```ts
import { folioSchema } from "starlight-theme-folio/schema";

schema: docsSchema({ extend: folioSchema }),
```

## 子入口速览

| 入口 | 用途 |
| --- | --- |
| `starlight-theme-folio` | Starlight 插件默认导出 |
| `starlight-theme-folio/schema` | front matter 字段扩展 `folioSchema` |
| `starlight-theme-folio/kit` | 20 个 MDX 组件统一导出 |
| `starlight-theme-folio/answers` | 折叠答案与文末汇总辅助函数 |
| `starlight-theme-folio/print` | 打印路由与冲突检测工具 |
| `starlight-theme-folio/categories` | 多级分类树与侧栏生成器 |
| `starlight-theme-folio/build` | 构建增强与正文性能补丁 |

## 本地验证

装包后跑一次构建；打印、搜索与分类入口是 `injectRoute` 注入的，构建通过即说明路由无冲突：

```bash
bunx astro build
```

## 常见问题

- **TOC 压缩或打印开关无效**：`docsSchema` 没有接 `folioSchema`。
- **没有语言切换**：站点未声明多个 locale；主题复用 Starlight 内置 `LanguageSelect`。
- **样式优先级异常**：未在 `astro.config` 显式配置 `scopedStyleStrategy: "where"`。
- **peer 冲突**：把 `@astrojs/starlight` 升到 0.43 以上，或降级主题。
