# 选项

> 状态列：`已定` = 契约已定，随包实现；`计划` = 尚未实现。实际可用性以 [`../ROADMAP.md`](../ROADMAP.md) 的阶段为准。

[English](options.en.md) | 中文

## 顶层

| 选项 | 类型 | 默认 | 状态 | 说明 |
| --- | --- | --- | --- | --- |
| `accents` | `Array<'gray' \| 'green' \| 'cream' \| 'dark'>` | 四档全开 | 已定 | ThemeSelect 可见条目 |
| `prefs` | `boolean` | `true` | 已定 | 阅读设置面板 |
| `answers` | `boolean` | `false` | 已定 | 折叠答案样式与三态按钮 |
| `print` | `boolean` | `false` | 已定 | 注入 `/print/[...slug]` |
| `encrypted` | `boolean` | `false` | 已定 | 启用 `EncryptedContent` 客户端解锁运行时 |
| `search` | `'page' \| 'native'` | `'page'` | 已定 | 独立搜索页或 Starlight 原生搜索 |
| `categories` | `false \| { tree: CategoryNode[]; basePath?: string; contentPrefix?: string }` | `false` | 已定 | 多级分类页与 sidebar 分组 |
| `fonts` | `object` | 见下 | 已定 | 中文 / 西文两组字体切换，全部 woff2 |
| `nav` | `Array<{ href: string; label: string; translations?: Record<string, string> }>` | `[]` | 已定 | 顶栏条目；空则沿用 sidebar |
| `footer` | `object` | 见下 | 已定 | 页脚版权、导航、社交链接与相关推荐开关 |
| `langPref` | `boolean` | `false` | 已定 | 按用户显式选择重定向 |
| `markdown` | `object` | 全开 | 已定 | Markdown 扩展插件开关 |
| `build` | `object` | 见下 | 已定 | 构建增强，见下节 |
| `perf` | `object` | 见下 | 已定 | 超大文档优化开关 |
| `seo` | `object` | 基础项默认开 | 已定 | Head SEO、JSON-LD、`/robots.txt` 与 `/rss.xml` |
| `geo` | `object` | 按需开启 | 已定 | `/raw/*.md`、问问 AI 分裂菜单、`llms.txt` 与 MCP 语料 |

## 外观

- `accents` 只控制可见条目，不改变配色值；`system` 恒在首位。
- 配色值走 `--folio-*` 设计令牌，见 [`tokens.md`](tokens.md)。

## 阅读设置

`prefs` 开启后提供正文宽度、可见栏位、顶部区域、中/西文字体、字号档位、段落间距；偏好写 localStorage，跨页保持。

## 折叠答案

`answers` 开启后：`<details data-answer>` 获得统一描边与间距，顶栏出现三态按钮（收起 / 展开 / 隐藏），阅读设置面板追加四态默认与文末汇总分表选项。依赖内容使用该契约。

## 打印

`print` 开启后注入打印路由。屏幕预览跟随主题与选中字体，导出 PDF 恒白底黑字。站点已有 `/print` 路由时构建报错。

## 搜索

`search: 'page'` 注入独立 `/search` 页（Pagefind 1.6，分类多选，窄屏折叠）。`'native'` 回退 Starlight 内置搜索。

## 导航与页脚

- `nav` 为空时顶栏只显示站点标题、搜索、主题与语言控件；非空时按数组顺序渲染，`href` 以前缀匹配高亮，支持 `translations` 按 locale 映射标签。
- `footer` 可配置 `copyright`、`brand`、`links`、`socials`、`relatedPosts`（默认 `true`）；不包含任何站点统计脚本。

## 语言

`langPref: true` 时，用户选择过的语言与当前路径不一致会重定向；未选择过则不动。禁止按 IP 或 `Accept-Language` 自动跳转。

## 字体

两组独立选择，组合成正文栈；默认 `{ cjk: 'song', latin: 'serif' }`。控件在阅读设置面板的“字体”分组。

| 组 | id | 来源 |
| --- | --- | --- |
| 中文 | `song` | 系统宋体（`Songti SC` / `SimSun` / `Noto Serif CJK SC`） |
| 中文 | `zhi-song` | 霞鹜新致宋 woff2 + 宋体回退 |
| 中文 | `hei` | 系统黑体（`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`） |
| 中文 | `maple-cn` | Maple CN woff2 + 黑体回退 |
| 中文 | `wen-kai` | 霞鹜文楷 woff2 + 楷体回退 |
| 西文 | `serif` | 系统衬线（`Georgia` / `Times New Roman`） |
| 西文 | `sans` | 系统无衬线（`-apple-system` / `Segoe UI` / `Roboto`） |
| 西文 | `mono` | Maple Mono woff2 + `ui-monospace` |

```ts
folio({
  fonts: {
    default: { cjk: "song", latin: "serif" },
    cjk: [
      { id: "song", label: "宋体", stack: "'Songti SC', 'SimSun', serif" },
      { id: "zhi-song", label: "霞鹜新致宋", stack: "'Folio ZhiSong', 'Songti SC', serif", woff2: "assets/fonts/zhi-song.woff2" },
    ],
  },
});
```

- `woff2` 必须是 `.woff2` 路径，否则启动报错；省略则只用 `stack`。
- 系统栈零字节；随包字体只在被选中时下载；只 preload 拉丁等宽一份。
- 代码块与 kbd 固定走等宽，不跟随西文选择。

## Markdown

| 键 | 默认 | 作用 |
| --- | --- | --- |
| `includes` | `true` | `<!-- @include: file{10-25} -->` 与 `#region` 片段导入 |
| `marker` | `true` | `==高亮=={.variant}` 五档 |
| `abbreviations` | `true` | `*[SSR]: 服务端渲染` 自动 `abbr` |
| `imageZoom` | `true` | 正文图片点击放大 |
| `figureMath` | `true` | `<figcaption>` 与 `<svg><text>` 内联公式 |
| `mermaid` | `true` | Mermaid 代码块转换与客户端缩放渲染 |

所有开关均可独立关闭；关闭任意一项不会影响其余插件运行。

## 构建增强

```ts
folio({
  build: {
    og: { outDir: "dist/og", scale: 0.75, concurrency: 4, fonts: [] },
    dataStore: "auto",
    optimizeSvg: false,
  },
});
```

| 键 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `og` | `false \| object` | `false` | 构建后并行渲染分享图；`scale` 默认 `0.75` |
| `dataStore` | `'auto' \| 'externalize' \| 'off'` | `'auto'` | 超大 data-store 外置策略 |
| `optimizeSvg` | `boolean` | `false` | 构建后对正文内联 SVG 跑 SVGO |

`og` 需要 `satori`、`sharp`、`@resvg/resvg-js`；`optimizeSvg` 需要 `svgo`。未安装时给出可读告警并跳过，不阻断其余构建。正文 CSS 性能补丁统一由下方 `perf.prosePatch` 控制。

## 超大文档

| 键 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `prosePatch` | `'off' \| 'warn' \| 'apply'` | `'warn'` | 替换 Starlight 三条正文选择器；`apply` 才改 CSS |
| `contentVisibility` | `boolean` | `true` | 屏外块启用 `content-visibility`，仅 screen |
| `headingLinks` | `boolean` | `false` | 标题锚点 SVG |
| `katexOutput` | `'html' \| 'htmlAndMathml'` | `'html'` | 公式输出层 |
| `imageAttrs` | `boolean` | `true` | 注入 `decoding` 与 `loading` |

- 不读站点数据、不写死阈值；每项可单独关闭。
- 上游选择器不匹配时只告警并跳过，不阻断构建。

## SEO（`seo.*`）

| 键 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `dedupTitle` | `boolean` | `true` | 去掉同名页重复的 `\| SiteTitle` 后缀 |
| `homeTitle` | `string` | — | 首页自定义 `<title>` |
| `ogMeta` | `boolean` | `true` | 输出 `og:image:type` / `alt` / `secure_url` 与 `twitter:image:alt` |
| `defaultOgImage` | `string` | — | 无 `ogImage` 与构建期 OG 图时的站点默认图 |
| `jsonLd` | `boolean \| object` | `true` | 首页输出 `Organization + WebSite(SearchAction) + Blog`，文档页输出 `BlogPosting + BreadcrumbList` |
| `chinaSocialMeta` | `boolean` | `true` | 输出 `itemprop`、`qq:*`、`weibo:*`、`bdapp:*` 分享标签 |
| `robots` | `boolean \| { extraRules?: string[] }` | `true` | 注入 `/robots.txt`（若站点已定义则自动跳过） |
| `rss` | `boolean \| { title?, description?, limit?, contentPrefix? }` | `true` | 注入零依赖 `/rss.xml` 与 RSS autodiscovery（若站点已定义则跳过） |
| `noindexUnlisted` | `boolean` | `true` | `unlisted: true` 页面输出 `noindex, nofollow` |
| `keywords` | `string \| string[]` | — | 可选 `<meta name="keywords">` |
| `verification` | `{ google?, baidu?, bing?, yandex? }` | `{}` | 搜索引擎站点验证标签 |

## GEO（`geo.*`）

| 键 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rawMarkdown` | `boolean` | `false` | 按需开启 `/raw/[...id].md`、`rel="alternate" type="text/markdown"` 与 PageTitle「复制 Markdown / 问问 AI」分裂按钮 |
| `llms` | `boolean \| object` | `false` | 按需在构建后生成 `dist/llms.txt`、`dist/llms-full.txt` 与 `dist/llms/{category}.txt` |
| `mcp` | `boolean \| object` | `false` | 按需开启 Agent 菜单 MCP 入口（`docHref` 默认 `/use-mcp`），并在配置 `outDir` 时生成 `catalog.js` / `bodies.js`（部署见 [`../user/mcp-deployment.md`](../user/mcp-deployment.md)） |
| `author` | `{ name?, email?, url?, github? }` | `{}` | 受限正文政策提示与 `llms.txt` 使用的作者联系信息 |
| `restrictedPolicy` | `string` | — | 自定义 `copyable: false && printable: false` 受限正文政策声明 |
| `restrictedPolicySummary` | `string[]` | — | `llms.txt` 顶部内容使用政策要点列表 |

## Front matter 扩展（`./schema`）

通过 `docsSchema({ extend: folioSchema })` 启用以下可选字段：

| 字段 | 类型 | 默认 | 用途 |
| --- | --- | --- | --- |
| `tocCompact` | `[number, number]` | — | `[层级, 每 N 条]` 压缩连续同级 TOC 条目（`0` 表示最深层） |
| `printable` | `boolean` | `false` | 允许生成 `/print/...` 路由并显示打印入口 |
| `copyable` | `boolean` | `true` | 是否允许复制正文与导出原始 Markdown（`false` 时启用禁选中与复制守卫） |
| `aiReadHref` | `string` | — | 覆盖「问问 AI」提示词中的原文 URL（常用于受限页指向公开说明） |
| `cover` | `image \| string` | — | 标题上方满宽封面横幅 |
| `contentPassword` | `string` | — | 配合 `encrypted: true` 启用构建期正文加密 |
| `foldQuestionHeadings` | `boolean` | `false` | 启用题目标题下内容折叠 |
| `tags` | `string[]` | `[]` | 标签列表，同时用于相关推荐匹配 |
| `pubDatetime` | `Date` | — | 发布日期，用于侧栏与分类排序 |
| `modDatetime` | `Date \| null` | — | 最近更新时间 |
| `unlisted` | `boolean` | `false` | 从侧栏、分类、RSS 与相关推荐中隐藏并输出 `noindex` |
