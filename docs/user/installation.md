# 安装

> 几分钟内将 Starlight Folio 接入 Astro 7 与 Starlight 0.43+ 项目，包含包管理器命令、插件注册与 front matter 扩展。

[English](installation.en.md) | 中文

## 前提

- Astro 7.x 与 `@astrojs/starlight` 0.43.x 或更高（`<1`）。
- Node 22.23.4 及以上，或 Bun 1.2 及以上；支持 `bun`、`pnpm`、`npm`。
- 在 `astro.config.mjs` 中显式设置 `scopedStyleStrategy: "where"`，确保主题样式层与 Starlight 0.43 优先级一致。

## 安装依赖

<!-- folio-code-tabs -->

```bash title="bun"
bun add starlight-theme-folio
```

```bash title="pnpm"
pnpm add starlight-theme-folio
```

```bash title="npm"
npm install starlight-theme-folio
```

<!-- /folio-code-tabs -->

> **本地联调提示**：若在当前 monorepo 内直接联调未发布版本，可将包名临时替换为 `bun add ./packages/starlight-theme-folio`，发包后切回上方正式包名即可。

## 最小配置

在 `astro.config.mjs` 中将 `folio()` 传入 `starlight({ plugins: [...] })`，并开启 `scopedStyleStrategy: "where"`：

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [folio()],
    }),
  ],
});
```

更多按需选项（打印、独立搜索、多级分类、字体、页脚统计与 SEO / GEO）见 [`../reference/options.md`](../reference/options.md)。

## 内容集合与 schema 扩展

Starlight 需要 `docs` 内容集合。`tocCompact`、`printable`、`copyable`、`cover`、`foldQuestionHeadings`、`contentPassword` 等 front matter 字段由 `starlight-theme-folio/schema` 提供；若未扩展，Astro 会在解析阶段静默丢弃这些字段。

新建或更新 `src/content.config.ts`：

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

## 子入口速览

| 入口 | 用途 |
| --- | --- |
| `starlight-theme-folio` | Starlight 插件默认导出与选项类型，另含全局运行时辅助（`addToast`、`emitToast`、`initSmoothDetails`、`animateDetailsOpen`、`animateDetailsClose` 等） |
| `starlight-theme-folio/schema` | front matter 字段扩展 `folioSchema` |
| `starlight-theme-folio/kit` | 37 个 MDX 组件统一导出（含 `AudioPlayer`、`FileTree` / `FileTreeFolder` / `FileTreeFile`、`FuseButton`、`ButtonGroup`、`CopyPrompt`、`LayerCard`、`RichTable`、`Callout`、`Card`、`MindMap`、`CardGrid` 等） |
| `starlight-theme-folio/lib/*` | Kit 客户端运行时子模块（如 `starlight-theme-folio/lib/kit/card-grid.ts` 的 `initCardGrids`、`lib/kit/enhance-init.ts` 的 `initFolioKitEnhancements`、`lib/kit/audio-player.ts` 与 `lib/kit/fuse-button.ts`） |
| `starlight-theme-folio/answers` | 折叠答案检测与文末汇总辅助函数 |
| `starlight-theme-folio/print` | 打印路由与冲突检测工具 |
| `starlight-theme-folio/categories` | 多级分类树与侧栏生成器 |
| `starlight-theme-folio/locale` | 注入路由、搜索与 404 共用的统一语言解析入口 |
| `starlight-theme-folio/i18n` | 主题双语标签读取函数 `folioT` 与 `getFolioLabels` |
| `starlight-theme-folio/build` | 构建增强（OG、SVGO、`llms.txt`、MCP 语料与正文性能补丁） |

## 本地验证

完成配置后运行类型检查与完整构建；`/search`、`/print` 与 `/categories` 由插件通过 `injectRoute` 注入，构建通过即说明无路由冲突：

<!-- folio-code-tabs -->

```bash title="bun"
bunx astro check && bunx astro build
```

```bash title="pnpm"
pnpm exec astro check && pnpm exec astro build
```

```bash title="npm"
npx astro check && npx astro build
```

<!-- /folio-code-tabs -->

## 常见问题

- **TOC 压缩或打印开关无效**：`docsSchema` 未接入 `folioSchema`。
- **没有语言切换控件**：站点未在 `starlight({ locales })` 中声明多个语言；单语言站点默认隐藏语言选择器。
- **样式优先级异常**：`astro.config.mjs` 遗漏了 `scopedStyleStrategy: "where"`。
- **peer 依赖冲突**：将 `astro` 升级至 7.x、`@astrojs/starlight` 升级至 0.43 或更高版本。
