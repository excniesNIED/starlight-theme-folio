# 主题插件

> 状态：已定。本文定义 `starlight-theme-folio` 插件入口与子入口的装配契约。

[English](plugin.en.md) | 中文

## 职责

- 导出默认 `folio(options)` Starlight 插件工厂函数，在 `i18n:setup` 与 `config:setup` 阶段装配主题。
- 通过虚拟模块 `virtual:starlight-theme-folio/config` 向组件和注入路由暴露标准化配置。
- 按选项注入样式、Starlight 组件覆写、独立路由、Markdown 插件、Expressive Code 样式与构建增强。

## 对外契约

| 入口 | 导出内容 | 说明 |
| --- | --- | --- |
| `starlight-theme-folio` | 默认导出 `folio` 插件工厂与选项类型 | 主包入口，默认启用皮肤、Chrome、ThemeSelect 与阅读设置 |
| `starlight-theme-folio/schema` | `folioSchema` | 供 `docsSchema({ extend: folioSchema })` 扩展 front matter 字段 |
| `starlight-theme-folio/kit` | 全部 30 个 MDX 组件 | 组件库统一导出 |
| `starlight-theme-folio/answers` | 折叠答案与文末汇总辅助函数 | 与 `./answers.css` 配套使用 |
| `starlight-theme-folio/print` | 打印路由与冲突检测工具 | 与 `./print.css` 配套使用 |
| `starlight-theme-folio/categories` | 分类树解析、侧栏生成与卡片组件 | 多级分类工具 |
| `starlight-theme-folio/build` | `patchStarlightProseCss`、data-store、SVG、OG、LLMs、MCP 钩子 | 构建增强、GEO 语料与超大文档优化 |
| `starlight-theme-folio/locale` | 统一语言解析、路径本地化与 404 语言同步 | 独立注入路由与自定义 404 复用 |
| `starlight-theme-folio/i18n` | `folioTranslations`、`getFolioLabels`、`folioT` | 中英文 UI 词条与辅助函数 |
| `starlight-theme-folio/components/*` | 组件覆写源文件 | 允许消费方二次包装（如演示站包装 `Footer`） |
| `starlight-theme-folio/styles/*` | 主题样式源文件 | 按需引用或覆盖 |

### 装配顺序

1. `i18n:setup`：注入 `en` 与 `zh-CN` 两套内置词条，不覆盖用户自定义词条。
2. `config:setup`：校验选项（包含字体 `.woff2` 路径后缀），合并 `customCss`（主题样式在前、用户 `customCss` 在后），只填充用户未手动覆写的 `components` 槽位。
3. Astro 集成：注册 `virtual:starlight-theme-folio/config` 与 `virtual:starlight-theme-folio/fonts.css`，按需 `injectRoute` 注入 `/search`、`/print/[...slug]`、`/categories` 路由，并挂载 `perf` 与 `build` 钩子。

### 不接管的边界

- 站点 `locales` 声明与多语言内容镜像由使用方维护。
- Content collection schema 无法由插件直接修改，必须由站点在 `src/content.config.ts` 手动接入 `folioSchema`。

## 依赖

- `@astrojs/starlight >=0.43.0 <1`、`astro >=7.0.0 <8`。
- `astro.config` 需启用 `scopedStyleStrategy: "where"`，否则主题样式与 Starlight 内部层级会失衡。

## 失败模式

- **非法字体扩展名**：`fonts` 中存在非 `.woff2` 路径时，在配置解析阶段立即抛错，不延迟到运行时。
- **路由冲突**：启用 `search: "page"`、`print: true` 或 `categories` 时，构建期检测用户 `src/pages/` 是否已占用目标路由，冲突直接报错而非静默覆盖。
- **未接 `folioSchema`**：`tocCompact`、`printable`、`cover`、`foldQuestionHeadings` 等字段会被 Zod 静默剥离，对应功能不触发。

## 验收

- 最小配置 `plugins: [folio()]` 下 `bunx astro build` 通过，用户自定义 `components.Footer` 不会被主题覆盖。
- 开启全部可选开关时，虚拟模块、子入口导出与注入路由全部通过类型检查与构建。
