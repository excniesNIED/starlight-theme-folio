# 安装

[English](installation.en.md) | 中文

## 前提

- Astro 7.x 与 `@astrojs/starlight` 0.43.x 或更高（`<1`）。
- Node 22 及以上；Bun 或 npm 均可。

## 安装

包尚未发布。发布前从本仓库本地安装验证：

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

`tocCompact`、`printable`、`copyable`、`cover` 等字段由主题的 `./schema` 提供。未接入时这些字段会被静默剥离：

```ts
import { folioSchema } from "starlight-theme-folio/schema";

schema: docsSchema({ extend: folioSchema }),
```

## 本地验证

装包后跑一次构建；打印与搜索入口是 `injectRoute` 注入的，构建通过即说明路由无冲突：

```bash
bunx astro build
```

## 常见问题

- **TOC 压缩无效**：`docsSchema` 没有接 `folioSchema`。
- **没有语言切换**：站点未声明多个 locale；主题复用 Starlight 内置 `LanguageSelect`。
- **peer 冲突**：把 `@astrojs/starlight` 升到 0.43 以上，或降级主题。
