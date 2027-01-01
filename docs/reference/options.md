# 选项参考

> 完整的 `starlight-theme-folio` 插件配置说明，包含最小可用配置、全量配置与各子系统可直接粘贴的 `astro.config.mjs` 片段。

[English](options.en.md) | 中文

## 顶层选项

| 选项 | 类型 | 默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `accents` | `Array<'gray' \| 'green' \| 'cream' \| 'dark'>` | 四档全开 | 控制 ThemeSelect 可见纸墨方案；[查看示例](#外观与阅读设置) |
| `prefs` | `boolean` | `true` | 阅读设置面板（宽度、栏位、顶部区域、字体、字号、间距）；[查看示例](#外观与阅读设置) |
| `answers` | `boolean` | `false` | 折叠答案样式、顶栏三态开关与文末汇总分表；[查看示例](#折叠答案与打印) |
| `print` | `boolean` | `false` | 注入独立白纸打印壳 `/print/[...slug]`；[查看示例](#折叠答案与打印) |
| `watermark` | `false \| FolioWatermarkOptions` | `false` | 统一可配置水印（标题、描述、颜色、字体、透明度、角度、平铺与分目标开关），覆盖打印、思维导图预览与全格式导出；[查看示例](#水印与思维导图) |
| `encrypted` | `boolean` | `false` | 启用 `EncryptedContent` 客户端 AES-256-GCM 解锁运行时；[查看示例](#全量配置) |
| `search` | `'page' \| 'native'` | `'page'` | 独立多级分类筛选搜索页 `/search` 或 Starlight 原生搜索；[查看示例](#搜索) |
| `categories` | `false \| FolioCategoriesOptions` | `false` | 多级分类页、侧栏分组与构建期未分类门禁；[查看示例](#分类) |
| `archives` | `boolean \| FolioArchivesOptions` | `false` | 按需注入按年月分组的 `/archives` 归档页；[查看示例](#分类) |
| `tags` | `boolean \| FolioTagsOptions` | `false` | 按需注入 `/tags` 标签云与 `/tags/[tag]` 详情页；[查看示例](#分类) |
| `mindmap` | `boolean \| FolioMindmapOptions` | `false` | 按需注入基于 `FullscreenShell` 的 `/mindmap` 纯 SVG 思维导图全屏工作台；[查看示例](#水印与思维导图) |
| `fonts` | `FontsUserConfig` | 黑体 + 西文等宽 | 独立中/西文字体注册（按需切片 CDN 或本地 woff2）；[查看示例](#字体) |
| `nav` | `FolioNavItem[]` | `[]` | 顶栏主导航（支持多语言 `translations`）；[查看示例](#导航与页脚) |
| `links` | `FolioLinkEntry[]` | `[]` | 挂载到分类树上的外链与快捷方式条目（无需占位 Markdown 文章）；[查看示例](#外部与快捷链接) |
| `footer` | `FolioFooterOptions` | 见下 | 2×2 页脚（导航、版权、社交、延迟 Umami 统计与相关推荐）；[查看示例](#导航与页脚) |
| `langPref` | `boolean` | `false` | 仅按用户显式语言选择持久化重定向；[查看示例](#语言偏好) |
| `markdown` | `FolioMarkdownOptions` | 全开 | Markdown 扩展插件开关；[查看示例](#markdown-扩展) |
| `build` | `FolioBuildOptions` | 见下 | OG 分享图、data-store 外置与 SVGO 优化；[查看示例](#构建增强) |
| `perf` | `FolioPerfOptions` | 见下 | 超大文档性能优化开关；[查看示例](#超大文档性能) |
| `seo` | `FolioSeoOptions` | 基础项默认开 | Head SEO、JSON-LD、`/robots.txt` 与 `/rss.xml`；[查看示例](#seo) |
| `geo` | `FolioGeoOptions` | 按需开启 | `/raw/*.md`、问问 AI 分裂按钮、`llms.txt` 与 MCP 语料及可选 SSR `/mcp`；[查看示例](#geo) |
| `adsense` | `false \| FolioAdsenseOptions` | `false` | Google AdSense 账号 meta 标签与延迟脚本注入；[查看示例](#广告接入) |
| `compat` | `FolioCompatOptions` | 见[旧浏览器兼容性](#旧浏览器兼容性) | `color-mix()` 与视口单位 CSS 回退、旧浏览器层叠扁平化、MathML 回退与浏览器升级提示；[查看示例](#旧浏览器兼容性) |

## 最小可用配置

只需两步即可启动主题：在 `astro.config.mjs` 的 `starlight({ plugins })` 接入 `folio()`，并在 `src/content.config.ts` 用 `folioSchema` 扩展 `docsSchema`。

`astro.config.mjs`：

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

`src/content.config.ts`（`schema` 扩展，见 [Front matter 扩展](#front-matter-扩展)）：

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

[返回顶层选项表](#顶层选项)

## 全量配置

生产文档站可按需组合所有核心能力：

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  scopedStyleStrategy: "where",
  markdown: {
    processor: unified({}),
  },
  integrations: [
    starlight({
      title: "My Docs",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        zh: { label: "简体中文", lang: "zh-CN" },
      },
      plugins: [
        folio({
          accents: ["gray", "green", "cream", "dark"],
          prefs: true,
          answers: true,
          print: true,
          watermark: {
            title: "My Docs",
            description: "https://docs.example.com",
          },
          encrypted: true,
          search: "page",
          archives: true,
          tags: true,
          mindmap: true,
          langPref: true,
          nav: [
            { href: "/docs/", label: "Docs", translations: { "zh-CN": "文档" } },
            { href: "/categories/", label: "Categories", translations: { "zh-CN": "分类" } },
          ],
          categories: {
            basePath: "/categories",
            onUncategorized: "error",
            tree: [
              {
                name: "Guides",
                translations: { "zh-CN": "指南" },
                path: "guides",
              },
            ],
          },
          footer: {
            copyright: "Copyright © 2026 My Docs. All rights reserved.",
            links: [
              { href: "/", label: "Home", translations: { "zh-CN": "首页" }, icon: "home" },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
            ],
            socials: [
              { href: "https://github.com/example/docs", label: "GitHub", icon: "github" },
              { href: "mailto:hello@example.com", label: "Email", icon: "mail", external: false },
            ],
            relatedPosts: { limit: 6 },
            rss: true,
            sitemap: true,
            analytics: {
              websiteId: "00000000-0000-0000-0000-000000000000",
              shareUrl: "https://analytics.example.com/share/your-share-slug",
              scripts: ["https://analytics.example.com/script.js"],
            },
          },
          seo: {
            dedupTitle: true,
            ogMeta: true,
            jsonLd: { organizationName: "My Docs" },
            robots: true,
            rss: true,
          },
          geo: {
            rawMarkdown: true,
            llms: { siteName: "My Docs" },
            mcp: { docHref: "/use-mcp" },
          },
        }),
      ],
    }),
  ],
});
```

[返回顶层选项表](#顶层选项)

## 外观与阅读设置

- `accents` 控制 `ThemeSelect` 可见的纸墨配色条目（`system` 恒在首位）；菜单内同时提供 12 套零 JS Shiki 代码高亮主题（默认与 `palette.css` 对齐的 `folio` 主题，另含 11 套精选 Shiki 预设）且与阅读设置同步，全站弹层均采用平滑位姿过渡。具体色彩令牌见 [`tokens.md`](tokens.md)。
- `prefs` 开启后在顶栏挂载阅读设置面板，提供正文宽度、可见栏位、顶部区域、三态表格显示、中/西文字体、代码高亮主题、字号与段距档位，跨页持久化于 `localStorage`。

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          accents: ["gray", "cream", "dark"],
          prefs: true,
        }),
      ],
    }),
  ],
});
```

[返回顶层选项表](#顶层选项)

## 折叠答案与打印

- `answers: true` 启用 `<details data-answer>` 统一样式、顶栏三态按钮（折叠 / 展开 / 隐藏）与阅读设置四态默认（含文末汇总分表）。
- `print: true` 注入独立 `/print/[...slug]` 白纸打印路由。仅当文章实际包含折叠答案时，打印设置面板才显示「打印答案模式」分区；屏幕预览跟随所选主题与字体，PDF 导出恒为白底黑字。
- 站点若已自行声明 `/print` 路由，启动或构建阶段会直接报错提示冲突。

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Course Notes",
      plugins: [
        folio({
          answers: true,
          print: true,
        }),
      ],
    }),
  ],
});
```

在需要开放打印按钮的文章 front matter 中添加 `printable: true`（需先扩展 `folioSchema`）。

[返回顶层选项表](#顶层选项)

## 水印与思维导图

- `watermark` 通过统一渲染内核驱动 `/print/` 预览与 PDF、思维导图实时视口、导出 SVG、PNG / 透明 PNG / JPG / PDF 及离线交互 HTML（含 HTML 内导出 SVG）。可配置 `title`、`description`、`layout`（`'auto' | 'center' | 'tile'`）、`angle`（默认 `-28`）、`color` / `darkColor`、`opacity` / `darkOpacity`、`titleFont` / `descriptionFont`、`titleSize` / `descriptionSize`、`gapX` / `gapY` 与 `targets`（按目标分别开关）；单页 front matter 可用 `watermark: false` 跳过。
- `mindmap: true`（或 `{ basePath: '/mindmap' }`）注入基于 `FullscreenShell` 的独立全屏工作台路由，与 Markdown ```` ```mindmap ```` 围栏和 `<MindMap />` 组件共享 14 种布局与全格式导出引擎。

```js
folio({
  mindmap: true,
  watermark: {
    title: "Starlight Folio",
    description: "https://folio.hxcn.dev",
    layout: "auto",
    angle: -28,
    opacity: 0.07,
    darkOpacity: 0.08,
  },
});
```

[返回顶层选项表](#顶层选项)

## 搜索

- `search: "page"`（默认）注入独立 `/search` 页面（Pagefind 1.6），按语言隔离检索实例，支持多级分类树 OR 多选筛选与章节 `sub_results` 命中高亮。
- `search: "native"` 回退至 Starlight 内置搜索弹窗。

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          search: "page",
        }),
      ],
    }),
  ],
});
```

[返回顶层选项表](#顶层选项)

## 分类

`categories` 驱动 `/categories` 总览与分支页、面包屑与搜索分类树。解析时会先剥离语言前缀（如 `zh/`），再按最长路径前缀匹配节点，确保中英文索引键稳定一致、展示名按当前语言渲染。

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tree` | `FolioCategoryNode[]` | 必填 | 多级分类树，每项含 `path`、`name`、可选 `translations`、`children` 与 `redirectTo` |
| `basePath` | `string` | `'/categories'` | 注入分类路由前缀 |
| `contentPrefix` | `string` | `''` | 文档 ID 剥离前缀（如 `'posts'`） |
| `skipTopLevel` | `string[]` | `[]` | 跳过分类校验的顶级目录 |
| `groups` | `FolioCategoryGroup[]` | `[]` | 可选分类总览多面板分组配置；省略（默认 `[]`）时保持既有顶级 Masonry 瀑布流布局不变 |
| `onUncategorized` | `'off' \| 'warn' \| 'error'` | `'warn'` | 构建期遇到未命中分类树的文档时告警或报错（逻辑不变） |

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          categories: {
            basePath: "/categories",
            onUncategorized: "error",
            tree: [
              {
                name: "Documentation",
                translations: { "zh-CN": "文档" },
                path: "docs",
                children: [
                  { name: "Guides", translations: { "zh-CN": "指南" }, path: "user" },
                  { name: "Reference", translations: { "zh-CN": "参考" }, path: "reference" },
                ],
              },
              {
                name: "Examples",
                translations: { "zh-CN": "示例" },
                path: "examples",
              },
            ],
          },
        }),
      ],
    }),
  ],
});
```

### 重定向与分组

- **分类重定向（`FolioCategoryNode.redirectTo?: string`）**：为树节点指定另一个分类路径（支持链式重定向，构建期解析到最终目标路径并防护循环引用）后，该节点不再渲染独立分类页：
  - `getStaticPaths` 跳过带 `redirectTo` 的节点，不为其生成 `dist` 页面；
  - `index.ts` 调用 `collectCategoryRedirects(tree, basePath)` 收集 `fromPath` → `toPath` 映射，注入 Astro `redirects`，并且**自动为非根 locale 追加前缀映射**（如 `/zh/<basePath>/<from>` → `/zh/<basePath>/<to>`）；
  - 侧栏（`buildCategorySidebar` 与 `Sidebar.astro`）和分类分支组件 `CategorySubTree.astro` 将 `redirectTo` 节点渲染为直接跳转链接（指向最终目标分类页 URL），而不是可折叠的 `<details>` 子树。
- **分组配置（`FolioCategoriesOptions.groups?: FolioCategoryGroup[]`）**：`groups` 非空时 `/categories` 总览按多面板分组渲染，每个分组对象包含：
  - `id: string`：分组标识；
  - `title: string`：分组标题；
  - `translations?: Record<string, string>`：分组标题本地化；
  - `categories: string[]`：列在该分组磁贴中的分类完整路径（须与 `categories.tree` 路径对应）；
  - `upcoming?: string[]`：显示在分组末尾的「即将推出 / 规划中」占位名称列表。
- **未分组兜底**：当 `groups` 非空时，任何未被任何分组收录的非空顶级分类会自动归入一个额外的兜底分组，标题取词条 `folio.categories.ungrouped`（中文「更多分类」，英文「More categories」），确保非空顶级分类绝不消失。当 `groups` 省略或为默认空数组 `[]` 时，页面保持原有顶级分类 Masonry 瀑布流不变。`onUncategorized` 的构建期未分类文档检查逻辑保持不变。

[返回顶层选项表](#顶层选项)

## 外部与快捷链接

`links`（`FolioLinkEntry[]`，默认 `[]`）用于把外部网站链接或站内快捷路径挂载到已有分类树上，而不必创建占位 Markdown 文章。配置在 `resolveFolioOptions` 阶段经 `resolveLinkEntries(user.links ?? [], categories.tree)` 校验并解析为 `ResolvedFolioLinkEntry[]`（写入虚拟配置的 `options.links`）；非法配置在启动 / 构建期直接抛出带条目 `id` 的错误。

| `FolioLinkEntry` 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 必填 | 唯一标识；空字符串或重复 `id` 报错 |
| `title` | `string` | 必填 | 显示标题；空字符串报错 |
| `href` | `string` | 必填 | `http://` 或 `https://` 外部地址，或以 `/` 开头的站内路径；其他格式报错 |
| `category` | `string` | 必填 | `categories.tree` 中的完整路径（如 `'docs/guides'`），解析时经 `findCategoryByPath` 校验必须真实存在；未启用 `categories` 时无法通过校验 |
| `aliases` | `string[]` | `[]` | 站内重定向来源路径列表（必须以 `/` 开头且不能为根路径 `/`），映射到该条目的 `href`；重复别名报错 |
| `target` | `'_blank' \| '_self'` | 外链 `'_blank'`，站内 `'_self'` | 打开方式；`http(s)` 外链强制 `'_blank'`（即便显式传 `'_self'` 也强制覆盖） |
| `description` | `string` | — | 链接简介（用于分类页链接卡片说明） |
| `translations` | `Record<string, string>` | — | 标题本地化映射（如 `{ "zh-CN": "指南" }`） |
| `pubDatetime` | `string` | — | ISO 日期字符串，解析时校验合法性，非法日期直接抛错 |
| `tags` | `string[]` | `[]` | 标签列表，在 `feed` 位置开启时参与标签聚合 |
| `badge` | `string` | — | 徽标文本（侧栏中渲染为 `variant: 'note'` 的 Starlight badge） |
| `placement` | `FolioLinkPlacement` | 三项均 `true` | 出现位置开关 `{ sidebar?: boolean; category?: boolean; feed?: boolean }`，未列字段均默认 `true` |
| `draft` | `boolean` | `false` | 设为 `true` 时在校验前直接跳过该条目，不进入任何输出 |

解析后的 `ResolvedFolioLinkEntry` 在保留有效字段的同时新增规范化字段：`aliases: string[]`、`isExternal: boolean`（按 `/^https?:\/\//i` 判断）、`target: '_blank' | '_self'`（外链强制 `'_blank'`）、`rel?: string`（当最终 `target === '_blank'` 时为 `'noopener noreferrer'`，否则为 `undefined`）、`pubDatetime?: string`（由输入日期规范化出的 ISO 字符串，保证经虚拟模块 JSON 序列化后类型不变）、`tags: string[]` 与完整的 `placement: Required<FolioLinkPlacement>`；`draft` 字段本身不进入结果。纯函数辅助 `resolveLinkTarget(href, target)` 与 `isExternalHref(href)` 也作为主入口导出。

### 投放位置行为与重定向

- **`placement.sidebar`**：侧栏链接通过 `buildCategorySidebar(options, links, extras)` 生成。该函数签名中第二个参数 `links` 接收 `readonly ResolvedFolioLinkEntry[]`（直接传入解析后配置中的 `options.links`，或自行调用 `resolveLinkEntries` 得到的数组），第三个参数 `extras` 可传 `{ basePath, redirectBadgeLabel }`。链接项追加到精确匹配 `category` 的分类分组末尾（`getSidebarLinks`），其 `attrs` 为：
  - 外链：`data-folio-external="true"` 加 `data-folio-link-id`，以及 `target="_blank"` 与 `rel="noopener noreferrer"`，渲染外链箭头图标；
  - 站内快捷链接：`data-folio-mirror="1"` 加 `data-folio-link-id`，不显示外链箭头，也不会抢占当前页的 `aria-current`（`fixMirrorCurrent` 保证）。
- **`placement.category`**：合并进匹配的分类页面与计数。`getCategoryLinks(links, categoryPath)` 返回精确挂在该路径下的链接，`getSubtreeCategoryLinks` 返回该路径及其子树下的全部链接；`routes/categories-branch.astro` 把链接卡片与条目数合并进对应分类分支，分类总览页磁贴计数同样纳入子树链接数。
- **`placement.feed`**：通过 `getFeedLinks(links)` 筛选出全部链接条目，合并进归档页 `/archives`（`ArchiveTagDoc` 存根按 `pubDatetime` 进入时间线）与标签页 `/tags`、`/tags/[tag]`（链接的 `tags` 参与标签桶聚合）。
- **别名重定向与 locale 限制**：`getLinkAliasRedirects(links)` 把所有未跳过条目的 `aliases` 展开为 `{ [alias]: href }` 字典，`index.ts` 将其作为 `linkRedirects` 合并进 Astro `redirects`（宿主的 `config.redirects` 同名键优先）。**注意**：`aliases` 不会自动为非根语言生成前缀重定向——例如配置 `/old-guide` 只会添加 `/old-guide` 这一条规则，`/zh/old-guide` 不会自动添加，需要多语言别名时请在宿主 `config.redirects` 中显式配置（这与 `categories` 的 `redirectTo` 会自动加非根 locale 前缀的行为不同）。

```js
// Snippet inside folio({ ... }) in astro.config.mjs
folio({
  categories: {
    tree: [
      { name: "Documentation", path: "docs", children: [{ name: "Guides", path: "guides" }] },
      { name: "External Reference", path: "external", redirectTo: "docs/guides" },
    ],
  },
  links: [
    {
      id: "astro-docs",
      title: "Astro Documentation",
      href: "https://docs.astro.build",
      category: "docs/guides",
      aliases: ["/astro"],
      tags: ["astro"],
      badge: "External",
      placement: { sidebar: true, category: true, feed: true },
    },
    {
      id: "github-repo",
      title: "Source Repository",
      href: "https://github.com/example/docs",
      category: "docs/guides",
      target: "_blank",
      placement: { sidebar: true, category: false, feed: false },
    },
  ],
});
```

[返回顶层选项表](#顶层选项)

## 字体

中文与西文通过严格 `unicode-range` 码位隔离实现完全独立切换：切换西文不会改变汉字与中文标点，切换中文也不会影响拉丁字符（`FontChoice` 字段为 `{ id, label, translations?, stack, family?, woff2?, stylesheet?, fallbackStack?, weight?, unicodeRange? }`，`FontsUserConfig` 为 `{ default?: { cjk?: string; latin?: string }; cjk?: FontChoice[]; latin?: FontChoice[] }`）。内置默认列表包含 **12 个中文字体**与 **8 个西文字体**；默认选中项仍是 `{ cjk: "hei", latin: "mono" }`（由 `default` 显式字段决定，不依赖数组下标），首屏零外部字体请求。中文远程 WebFont（`smiley`、`wen-kai`、`sarasa`、`siyuanhei`、`siyuansong`、`zhi-song`、`xi-hei`、`maple-cn`）采用按需加载的 `cn-font-split` 切片样式表（`font-display: swap`），仅在用户选中时拉取，失败时落回各自的 `fallbackStack`；西文远程字体（`inter`、`geist`、`jetbrains`、`firamono`、`sourceserif`）按需加载切片 `stylesheet` 或单个 `.woff2` 文件。

| 组 | `id` | 默认来源（按面板顺序） |
| --- | --- | --- |
| 中文 | `hei` | 系统黑体（`PingFang SC` / `Microsoft YaHei` / `Noto Sans CJK SC`），默认项、零请求 |
| 中文 | `song` | 系统宋体（`Songti SC` / `SimSun` / `Noto Serif CJK SC`），零请求 |
| 中文 | `kai` | 系统楷体（`Kaiti SC` / `KaiTi` / `STKaiti`），零请求 |
| 中文 | `fangsong` | 系统仿宋（`FangSong` / `STFangsong` / `FangSong_GB2312`），零请求 |
| 中文 | `smiley` | 得意黑（Smiley Sans）按需切片 CDN + 系统黑体回退 |
| 中文 | `wen-kai` | 霞鹜文楷按需切片 CDN + 楷体回退 |
| 中文 | `sarasa` | 更纱黑体（Sarasa Gothic SC）按需切片 CDN + 系统黑体回退 |
| 中文 | `siyuanhei` | 思源黑体（Noto Sans CJK，可变字重 `250 900`）按需切片 CDN + 黑体回退 |
| 中文 | `siyuansong` | 思源宋体（Noto Serif CJK）按需切片 CDN + 宋体回退 |
| 中文 | `zhi-song` | 霞鹜新致宋按需切片 CDN + 宋体回退 |
| 中文 | `xi-hei` | 霞鹜新晰黑按需切片 CDN + 黑体回退 |
| 中文 | `maple-cn` | Maple CN（`Maple Mono NF CN`）按需切片 CDN + 等宽黑体回退 |
| 西文 | `mono` | `Folio Maple Mono`（内置 woff2，严格拉丁 `unicode-range`），默认项 |
| 西文 | `sans` | `Folio Latin Sans`（严格拉丁 `unicode-range`） |
| 西文 | `serif` | `Folio Latin Serif`（严格拉丁 `unicode-range`） |
| 西文 | `inter` | Inter（切片 `stylesheet`，可变字重 `100 900`）+ `Folio Latin Sans` 回退 |
| 西文 | `geist` | Geist（按需单个 `.woff2`，可变字重 `100 900`）+ `Folio Latin Sans` 回退 |
| 西文 | `jetbrains` | JetBrains Mono（按需 `.woff2`，字重 `100 800`）+ `Folio Maple Mono` 回退 |
| 西文 | `firamono` | Fira Mono（按需 `.woff2`，字重 `400`）+ `Folio Maple Mono` 回退 |
| 西文 | `sourceserif` | Source Serif（按需 `.woff2`，可变字重 `200 900`）+ `Folio Latin Serif` 回退 |

支持本地 `woff2` 或远程切片 `stylesheet` 自定义注册：

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          fonts: {
            default: { cjk: "hei", latin: "mono" },
            cjk: [
              { id: "hei", label: "Heiti", stack: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif" },
              {
                id: "xi-hei",
                label: "LXGW Neo XiHei",
                family: "LXGW Neo XiHei",
                stylesheet: "https://fontsapi.zeoseven.com/19/main/result.css",
                stack: "'LXGW Neo XiHei', 'PingFang SC', 'Microsoft YaHei', sans-serif",
              },
            ],
          },
        }),
      ],
    }),
  ],
});
```

- 自定义 WebFont `family` 必须提供合法 `.woff2` 路径或 `stylesheet` URL，否则启动期立即报错拦截。
- 代码块与 `<kbd>` 固定使用 `--folio-font-mono`，不跟随西文正文选项变化。

[返回顶层选项表](#顶层选项)

## 导航与页脚

- `nav` 为空时顶栏仅显示站点标题与工具控件；非空时按数组顺序渲染并自动本地化 `href` 与 `translations`。
- `footer` 在桌面端采用 2×2 网格（左列上方导航 / 下方版权，右列上方社交图标 / 下方访问量），移动端自动堆叠，打印时整体隐藏。
- `footer.analytics` 将 Umami 统计接入沉淀为主题原生能力：追踪脚本经 `scheduleFolioAnalytics` 在 `Footer.astro` 与 `FullscreenShell.astro` 共用空闲单次注入（尊重 `localStorage["umami.disabled"] === "1"`），交互工作台可通过 `trackFolioPageview` 上报带 Query 的虚拟页面浏览（自动去重并在 `script.js` 就绪后冲洗）；`/api/share/:slug` 访问量查询在**进入页面时单次拉取**（`cacheTtlMs` 默认 `0`，不设任何后台定时轮询以保障性能），页脚默认展示「浏览量」（`Views`）与「在线」（`Online`，最近一小时访客数）。

| `footer` 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `copyright` | `string` | — | 自定义完整版权文案（内联自动年份同步） |
| `brand` | `{ label: string; href?: string }` | — | 未填 `copyright` 时渲染版权图标 + 动态年份 + 品牌 |
| `poweredBy` | `boolean \| { label: string; href?: string }` | `false` | 可选在版权区后追加 “Powered by …” 归属链接 |
| `links` | `FolioFooterLink[]` | `[]` | 左上导航链接，可选 `icon` 与 `translations` |
| `socials` | `FolioFooterLink[]` | `[]` | 右上社交图标（支持 `github`、`x`、`qq`、`bilibili`、`mail`、`copyright` 等 90 枚内置图标） |
| `relatedPosts` | `boolean \| { limit?: number; pathAliases?: Record<string, string> }` | `{ limit: 6, pathAliases: {} }` | 文末混合打分双列相关推荐（默认最多 6 篇）与 404 旧路径别名映射 |
| `rss` / `sitemap` | `boolean` | `false` | 在导航末尾追加 RSS / 网站地图链接 |
| `analytics` | `false \| FolioFooterAnalyticsOptions` | `false` | Umami 脚本注入与入页单次统计展示（`shareUrl`、`websiteId`、`scripts`、`showViews`、`showOnline`、`cacheTtlMs`） |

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
      plugins: [
        folio({
          footer: {
            copyright: "Copyright © 2026 My Docs. All rights reserved.",
            links: [
              { href: "/", label: "Home", translations: { "zh-CN": "首页" }, icon: "home" },
              {
                href: "/categories/",
                label: "Categories",
                translations: { "zh-CN": "分类" },
                icon: "categories",
              },
            ],
            socials: [
              { href: "https://github.com/example/docs", label: "GitHub", icon: "github" },
              { href: "mailto:hello@example.com", label: "Email", icon: "mail", external: false },
            ],
            relatedPosts: { limit: 6 },
            rss: true,
            sitemap: true,
            analytics: {
              websiteId: "00000000-0000-0000-0000-000000000000",
              shareUrl: "https://analytics.example.com/share/your-share-slug",
              scripts: ["https://analytics.example.com/script.js"],
              showViews: true,
              showOnline: true,
              cacheTtlMs: 0,
            },
          },
        }),
      ],
    }),
  ],
});
```

[返回顶层选项表](#顶层选项)

## 语言偏好

`langPref: true` 时，仅当用户通过语言选择器显式切换过语言（写入 `localStorage["folio-lang"]`）且当前路径前缀不一致时执行跳转；首次访问绝不依据 IP 或 `Accept-Language` 自动跳转。

[返回顶层选项表](#顶层选项)

## Markdown 扩展

| 键 | 默认值 | 作用 |
| --- | --- | --- |
| `includes` | `true` | `<!-- @include: file{10-25} -->` 与 `#region` 片段导入 |
| `marker` | `true` | `==高亮=={.variant}` 八色荧光笔与语义别名（`info` / `tip` / `note` 紫 / `caution` / `warn` / `danger`，裸写法默认 `orange`） |
| `abbreviations` | `true` | `*[SSR]: 服务端渲染` 自动生成支持触屏 / 键盘 / 悬停浮层的 `<abbr>` |
| `imageZoom` | `true` | 正文图片点击与键盘灯箱放大（自动跳过装饰小图标） |
| `figureMath` | `true` | `<figcaption>` 与 `<svg><text>` 内联公式 |
| `mermaid` | `true` | Mermaid 代码块转换与客户端缩放渲染 |
| `mindmap` | `true` | 纯 HAST ```` ```mindmap ```` 围栏转换（`.md` / `.mdx` 通用，数据按需异步拉取，不污染 `public/`） |
| `tableLayout` | `true` | 智能表格包装（`.folio-table-wrap`）、紧凑/定宽分档与 `<wbr>` 软断点注入，配合阅读设置三态表格显示 |
| `richTable` | `true` | 纯 HAST ```` ```table ```` 多列块级表格 DSL，单元格内可直接写代码块、公式、列表与合并行列 |
| `prompt` | `true` | 将 ```` ```prompt ```` 围栏编译为 CopyPrompt 标记（纯 HAST `<figure class="folio-copy-prompt folio-code not-content">` 与复制按钮，与 `CopyPrompt` 视觉一致；由 `remarkPrompt` 实现，经 `createFolioMarkdownPlugins` 挂载） |

此外，主题默认启用两项结构性增强：连续两个及以上 `layout="half"` 卡片自动编组为 CSS Grid（`rehypeCardGrid`），以及 `<!-- folio-code-tabs -->` 注释包裹的纯 Markdown 多标签代码块（`remarkCodeTabs`）。`remarkPrompt` 从 `markdown/index.ts` 一并导出；设为 `markdown: { prompt: false }` 可关闭 ```` ```prompt ```` 编译。挂载这些 Markdown 插件需宿主使用 `@astrojs/markdown-remark` 的 `unified()` 处理器（见 `index.ts` 挂载条件）。

[返回顶层选项表](#顶层选项)

## 构建增强

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `og` | `false \| FolioOgOptions` | `false` | 构建后并行渲染分享图；`scale` 默认 `0.75` |
| `dataStore` | `'auto' \| 'externalize' \| 'off'` | `'auto'` | 超大 data-store 外置策略 |
| `optimizeSvg` | `boolean` | `false` | 构建后对正文内联 SVG 运行 SVGO |

```js
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          build: {
            og: { outDir: "dist/og", scale: 0.75, concurrency: 4, fonts: [] },
            dataStore: "auto",
            optimizeSvg: false,
          },
        }),
      ],
    }),
  ],
});
```

`og` 需要可选对等依赖 `satori`、`sharp`、`@resvg/resvg-js`；`optimizeSvg` 需要 `svgo`。未安装时输出可读告警并跳过，不阻断其余构建。

[返回顶层选项表](#顶层选项)

## 超大文档性能

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prosePatch` | `'off' \| 'warn' \| 'apply'` | `'warn'` | 替换 Starlight 三条高开销正文选择器；仅 `'apply'` 改写 CSS |
| `contentVisibility` | `boolean` | `true` | 屏外块启用 `content-visibility`，仅屏幕生效 |
| `headingLinks` | `boolean` | `false` | 标题锚点 SVG |
| `katexOutput` | `'mathml' \| 'html' \| 'htmlAndMathml'` | `'mathml'` | 公式输出模式：默认原生 MathML + 内置 Latin Modern Math 字体（零 KaTeX 样式开销） |
| `imageAttrs` | `boolean` | `true` | 自动注入 `decoding` 与 `loading` |
| `prefetchStrategy` | `"tap" \| "hover" \| "viewport"` | `undefined` | Astro `prefetch.defaultStrategy` 覆盖项；默认 `undefined` 完全不改动宿主 `prefetch` 配置，显式设置时 `index.ts` 通过 `updateConfig` 写入 `prefetch.defaultStrategy`。它与 Folio 共享元素过渡 `transition:name` 正交，`transition:name` 始终照常启用 |
| `sidebarLazy` | `boolean` | `false` | 把完整侧栏树外置到 `/sidebar-data.json` 并在客户端按需水合折叠分组；开启时自动把 `styles/sidebar-lazy.css` 加入 `customCss` |

### 侧栏懒加载（`perf.sidebarLazy`）

开启 `perf.sidebarLazy: true` 后，侧栏 SSR 与客户端行为如下（构建与缓存成本详见 [`build-perf.md`](../subsystems/build-perf.md) 对应章节）：

- **预渲染 JSON 端点**：注入 `/sidebar-data.json`（`routes/sidebar-data.json.ts`，`export const prerender = true`），导出 Starlight `getSidebar` 生成的完整侧栏紧凑 JSON。响应带 `ETag`（内容 SHA-256 十六进制摘要）、`Cache-Control: public, max-age=3600, stale-while-revalidate=86400` 并支持 `If-None-Match` 命中时返回 `304`。若宿主已在 `src/pages/` 定义 `sidebar-data.json` 页面（或 `.ts` / `.js` / `.mjs` 端点）或在 `public/` 放置 `sidebar-data.json` 文件，主题自动跳过注入、不覆盖宿主文件。`robots.txt`（由主题生成时）也会自动追加 `Disallow: <base>/sidebar-data.json`。
- **SSR 剪枝与无 JS 回退**：`Sidebar.astro` 用 `pruneSidebarForSSR` 完整保留当前页所在祖先链和默认展开分组，其余折叠的非当前分组在服务端裁剪为轻量占位节点，附带回退链接（`fallbackHref` / `categoryHref`）——禁用 JavaScript 的用户点击链接依然可正常导航。
- **客户端按需水合与保护**：客户端在 `<details>` 展开时懒拉取 JSON 填充子项，具备 **6 秒 `AbortController` 超时**、浏览器空闲预取（`requestIdleCallback`）与指针悬停 / 键盘聚焦预热、同版本 inflight Promise 去重；渲染时做分组标签校验，位移不匹配时尝试兄弟标签回退查找，仍失败则保留 SSR 回退链接不渲染错树。与 `<SidebarPersister>` 的滚动与展开状态持久化兼容，自动水合恢复为展开状态的分组。镜像快捷链接（`data-folio-mirror`）通过 `fixMirrorCurrent` 永不抢占 `aria-current="page"`。
- **多语言注意事项**：`/sidebar-data.json` 是单根语言（根 / 默认 locale）负载文件，不按每个非根 locale 分别生成 JSON；在非根语言页面上，客户端标签比对不一致时会安全回退到 SSR 已有链接（功能正常，只是不执行懒展开替换）。

[返回顶层选项表](#顶层选项)

## SEO

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `dedupTitle` | `boolean` | `true` | 去掉与站点同名页面的重复 `\| SiteTitle` 后缀 |
| `homeTitle` | `string` | — | 首页自定义 `<title>` |
| `titleTemplate` | `string` | `undefined` | 文档页 `<title>` 模板字符串（去除首尾空白后非空才生效），支持 `{title}`、`{category}`、`{rootCategory}`、`{site}` 占位符 |
| `aggregateDescriptions` | `boolean` | `true` | 在分类、标签与归档聚合路由输出更丰富的 SEO `<title>` 与 `description`，同时保持可见 `<h1>` 简洁干净 |
| `ogMeta` | `boolean` | `true` | 输出 `og:image:type`、`alt`、`secure_url` 与 `twitter:image:alt` |
| `defaultOgImage` | `string` | — | 无 `ogImage` 与构建期 OG 图时的站点默认图 |
| `jsonLd` | `boolean \| FolioJsonLdOptions` | `true` | 首页输出 `Organization + WebSite + Blog`，文档页输出 `BlogPosting + BreadcrumbList` |
| `chinaSocialMeta` | `boolean` | `true` | 输出 `itemprop`、`qq:*`、`weibo:*`、`bdapp:*` 分享标签 |
| `robots` | `boolean \| { extraRules?: string[] }` | `true` | 注入 `/robots.txt`（若站点已定义则自动跳过） |
| `rss` | `boolean \| FolioRssOptions` | `true` | 注入零依赖 `/rss.xml` 与 RSS autodiscovery（若站点已定义则跳过） |
| `noindexUnlisted` | `boolean` | `true` | `unlisted: true` 页面输出 `noindex, nofollow` |
| `keywords` | `string \| string[]` | — | 可选 `<meta name="keywords">` |
| `verification` | `{ google?, baidu?, bing?, yandex? }` | `{}` | 搜索引擎站点验证标签 |

- **`titleTemplate` 行为**：在 `Head.astro` 中替换 `{title}`（页面标题）、`{category}`（分类链最近一级分类名称）、`{rootCategory}`（顶级分类名称）与 `{site}`（当前语言的站点标题）。当模板包含 `{category}` 而当前页面没有分类链（或未启用 `categories`、非文档页）时回退到默认标题；替换结果非空时通过 `dedupTitle` 过滤机制干净地移除原 `<title>` 并替换为新标题，**不影响 `og:title`** 与正文可见 `<h1>`。
- **`aggregateDescriptions` 行为**：默认开启时由 `lib/seo-meta.ts` 的分类 / 标签 / 归档元数据生成器产出带数量与示例名称摘要的 `<title>` 和 `description`；可见 `<h1>` 继续使用简短标题，不追加这些 SEO 文案。完整规则见 [`../subsystems/seo-geo.md`](../subsystems/seo-geo.md)。

[返回顶层选项表](#顶层选项)

## GEO

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rawMarkdown` | `boolean` | `false` | 按需开启 `/raw/[...id].md`、`rel="alternate" type="text/markdown"` 与「复制 Markdown / 问问 AI」分裂按钮；`geo.mcp.serve` 成功注入 SSR 路由时自动设为 `true` |
| `llms` | `boolean \| FolioLlmsOptions` | `false` | 构建后生成 `dist/llms.txt`、可选 `dist/llms-full.txt` 与 `dist/llms/{category}.txt` 分类切片 |
| `mcp` | `boolean \| FolioMcpOptions` | `false` | 开启 Agent 菜单 MCP 入口（`docHref` 默认 `/use-mcp`），在配置 `outDir` 时生成 `catalog.js` / `bodies.js`（静态语料），并支持通过 `serve: true` 注入 SSR `/mcp`（见 [`../user/mcp-deployment.md`](../user/mcp-deployment.md)） |
| `author` | `{ name?, email?, url?, github? }` | `{}` | 受限正文政策提示与 `llms.txt` 使用的作者联系信息 |
| `restrictedPolicy` | `string` | — | 自定义 `copyable: false && printable: false` 受限正文声明 |
| `restrictedPolicySummary` | `string[]` | — | `llms.txt` 顶部内容使用政策要点列表 |

### `geo.llms` 子字段

除 `siteName`、`tagline`、`summary`、`whenToUse`、`notFor`、`navLinks`、`recentLimit`（默认 `15`）、`contentPrefix`（默认 `''`）、`extraSources`（默认 `[]`）外，新增：

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `maxSliceBytes` | `number` | `0` | 分类切片 `.txt` 字节预算上限。默认 `0` 为不限大小，保持非递归单顶级分片行为；`> 0` 时超预算且有子分类的切片递归拆分为互不重叠的子分片（父级直属文档单独成片，叶分片超限或无子可拆时告警），陈旧 `.txt` 分片自动清理 |
| `full` | `boolean` | `true` | 设为 `false` 时不生成 `llms-full.txt`，删除输出目录中残留的 `llms-full.txt` 文件，并同步从 `llms.txt` 的全文导出链接列表中移除它 |

**MCP URL 广播修正**：`llms.txt` 现在只在 `geo.mcp.endpoint` 被显式配置，或 `geo.mcp.serve` 实际生效（站点具备 SSR 条件成功注入 `/mcp`）并通过第 6 个参数 `mcpServedUrl` 传给 `generateLlmsFiles` 时，才写入 `/mcp` 连接地址说明；不再仅因生成了 MCP 数据文件就错误宣传 `/mcp` 端点。

### `geo.mcp` 子字段

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `endpoint` | `string` | — | 显式外部 MCP 端点 URL（配置后优先写入 `llms.txt` 连接说明） |
| `docHref` | `string` | `'/use-mcp'` | 页面 Agent 菜单「用 MCP」指南链接路径 |
| `outDir` | `string` | — | 配置后构建期在该目录生成 `catalog.js` 与 `bodies` 模块 |
| `siteName` / `alias` / `description` | `string` | — | MCP 语料与 SSR 服务的站点名称、服务标识与简介 |
| `contentPrefix` / `extraSources` | `string` / `FolioGeoContentSource[]` | `''` / `[]` | 文档 ID 前缀过滤与额外静态语料目录（`contentPrefix` 同样过滤 SSR 目录） |
| `maxBodyChunkBytes` | `number` | `0` | 默认 `0` 输出单文件 `bodies.js`（`export const bodies = {...}`）；`> 0` 时拆分为多个各导出 `export const bodies = {...}` 的 `bodies-N.js` 模块，并由 `bodies.js` 静态导入聚合（`export const bodies = Object.assign({}, ...)`），保持 `import { bodies }` 契约不变；两种模式写入前均清理陈旧 `bodies-*.js`，单条超限独立成块并告警 |
| `serve` | `boolean` | `false` | 在 `output: "server"` 或配置了 `adapter` 时注入 SSR `/mcp` 路由（`prerender = false`）；纯静态配置下 `logger.warn` 并跳过注入 |

### `geo.mcp.serve`（SSR MCP 端点）

`geo.mcp.serve: true` 注入 `routes/mcp.ts`（`export const prerender = false`）作为 Streamable HTTP 端点。它依赖 `get_post` 运行时拉取 `/raw/{docId}.md` 正文，因此只要 SSR 路由成功注入就会自动开启 `geo.rawMarkdown` 并输出 `logger.info`；`/mcp` 路由内部也会二次检查 `serve` 开关，关闭时返回 404。

- **语料与安全**：目录来自 `getCollection("docs")`，排除 `draft`、`unlisted`、`splash`（`template: "splash"`）、带 `contentPassword`、未来定时发布（含 15 分钟提前窗口）以及 `contentPrefix` 之外的文档，与 `/raw` 的 ID 规则一致。正文拉取去除 YAML front matter、保留折叠的 `<details data-answer>`；受限文档（`copyable: false` 且 `printable !== true`）在调用 `getBody` **之前**先判 `restricted`，只返回政策提示、绝不拉取正文。`getBody` 优先在进程内通过共享的 `loadRawMarkdownText` 直接读取文档源文件（`.mdx` 经 `degradeMdxDocument` 降级，保留折叠答案块），不依赖 HTTP 回环；未命中时再回退请求 `/raw`（`routes/raw-md.ts` 已声明 `export const prerender = true`，静态与 SSR 站都会预渲染静态 `/raw` 文件），回退通道优先用 Cloudflare `context.locals.runtime.env.ASSETS.fetch`，否则用带 `import.meta.env.BASE_URL` 前缀的同源 `fetch`。
- **四个只读工具**：`search_posts`（仅按 `title` / `description` / `tags` 元数据打分，参数 `query: string` 必填且按空格拆词全部命中，可选 `category?: string` 限定分类子树，`limit?: number` 整数 `1`–`30` 默认 `10`）、`get_post`（参数 `id: string`，支持 `docId`、URL 路径或 slug）、`list_categories`（可选 `category?: string`）、`get_llms_index`（无参数，读取 `/llms.txt`）。全部声明只读与幂等。
- **传输与 CORS**：使用 `createMcpHandler(..., { legacy: "stateless" })` 提供 Streamable HTTP，附带开放 CORS 响应头与 `OPTIONS` 预检 `204` 处理（面向公开只读语料，本身不含鉴权，私有部署请在网关层加保护）。
- **可选对等依赖**：`@modelcontextprotocol/server`（`^2.4.0`，Apache-2.0，声明为 optional peer）在首次请求 `/mcp` 时才动态导入；未安装时端点返回带安装提示的 `503` JSON，不影响其他页面构建与访问。`zod`（代码使用 `zod/v4`）为必需依赖，已随 Astro 依赖链安装。

宿主最小配置示例（需自行安装适配器包）：

```js
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  site: "https://docs.example.com",
  output: "server",
  adapter: node({ mode: "standalone" }),
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [
        folio({
          categories: {
            tree: [{ name: "Guides", path: "guides" }],
          },
          geo: {
            rawMarkdown: true,
            llms: true,
            mcp: { serve: true },
          },
        }),
      ],
    }),
  ],
});
```

[返回顶层选项表](#顶层选项)

## 广告接入

`adsense`（`false | FolioAdsenseOptions`，默认 `false`）启用 Google AdSense 基础接入，不自动创建广告位容器：

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `client` | `string` | 必填（非空） | AdSense 发布商 ID（如 `'ca-pub-1234567890123456'`），为空字符串时启动即抛错 |
| `scriptSrc` | `string` | `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<client>` | 自定义脚本加载 URL（默认自动拼接 `client` 参数并编码） |

开启后：

- `Head.astro` 输出 `<meta name="google-adsense-account" content={client}>` 验证标签；
- `Footer.astro` 调用 `scheduleFolioAdSense(adsense)`：脚本推迟到 `window.load` 之后的浏览器空闲时段注入（`requestIdleCallback` 超时 2 秒，不支持时回退 `1.2s` 的 `setTimeout`）；
- 注入的 `<script>` 带 `async` 与 `crossorigin="anonymous"`；通过 DOM 已有脚本检测与 `window` 单例标记双重去重，抵抗 ClientRouter 切页重复挂载；脚本加载失败时移除标签并复位标记，但**不自动重试循环**；路径包含 `/print/` 时完全跳过加载。

[返回顶层选项表](#顶层选项)

## 旧浏览器兼容性

`compat`（`FolioCompatOptions`）统一控制 CSS 兼容回退与旧内核运行时提示，各字段默认如下：

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `colorMixFallback` | `boolean` | `true` | 构建期 Vite/PostCSS 生成 `color-mix()` 与动态视口单位回退 |
| `legacyBrowsers` | `boolean` | `false` | 面向 Chrome 86 / Safari 14 等旧内核的构建目标降级、双份层叠扁平化与选择器降级产物、无脚本可读兜底与运行时加载器 |
| `mathmlFallback` | `boolean` | 取 `legacyBrowsers` 值 | 在不支持 MathML Core 的浏览器上按需回退渲染 KaTeX HTML |
| `browserNotice` | `boolean` | `false` | 为应用内 WebView 与过旧浏览器显示升级提示 `<dialog>` 与下载建议 |

### `colorMixFallback`

- 当 `colorMixFallback` 或 `legacyBrowsers` 开启时，主题挂载 `createFolioCompatCssPlugin`（`build/compat-vite.ts`，`enforce: "pre"`），自动为 `color-mix()` 声明生成静态颜色回退与通道伴随自定义属性（`-r`、`-g`、`-b` 及 `-a`），并附加 `@supports (color: color-mix(in srgb, red, red))` 副本规则块。通道变量解决了 `var()` 计算值失效导致整条 `color-mix()` 被浏览器静默丢弃的问题，现代浏览器下仍走原 `color-mix()` 渲染，视觉完全一致。
- 同时在 `dvh` / `svh` / `lvh` / `dvw` 等视口单位声明前插入对应 `vh` / `vw` 声明，若前面紧邻已有回退则不重复插入。Mermaid 主题配色改用纯 JS sRGB 颜色混合 `mixColors`，不再用 `color-mix` 探针；Expressive Code 标签页与标题边框使用通道 `rgba(var(--sl-color-fg-r), ...)` 写法。

### `legacyBrowsers`

- **构建配置**：额外把客户端构建目标设为 `chrome86`、`edge86`、`firefox90`、`safari14`、`ios14`（仅 `client` 环境 `configEnvironment` 修改 `build.target`），并把 Vite `cssTarget` 设为同一列表以避免媒体查询范围语法（如 `(width >= 768px)`）。
- **双份独立样式表**：`astro:build:done` 中由 `emitFolioLegacyLayersCss` 输出 `dist/folio-legacy-layers.css`（按 Starlight 层顺序扁平化后的 `@layer` 规则）与 `dist/folio-legacy-86.css`（在前者基础上追加无层 Astro 作用域规则，并用 `postcss-selector-parser` 把简单 `:where()`/`:is()` 降级为普通类或 `:-webkit-any()`、拆分 `:not(:-webkit-any(:lang(...)))`、丢弃 `:has()` 与复杂否定）。原始现代 CSS 产物完全不剥层、不改动。
- **内联加载脚本**：`Head.astro` 注入 `legacyLayerInlineLoaderScript(baseUrl)`。现代浏览器原生存在 `CSSLayerBlockRule`，脚本立即返回、发起 **0 个额外请求**；不支持层叠层的旧浏览器才 polyfill `Object.hasOwn`、`Array.prototype.at`、`String.prototype.at`、`findLast`、`findLastIndex`，再用 `CSS.supports("selector(:where(*))")` 二选一加载 `folio-legacy-86.css` 或 `folio-legacy-layers.css`，把 `<link>` 插到首个样式表之前（让无层规则按原层叠优先级覆盖），加载完成后写 `data-folio-legacy-ready`，并通过 `MutationObserver` 与 `astro:after-swap` 展开内联 `<style>` 中的 `@layer`、降级内联 `:where(.astro-*)` 作用域；`astro:before-swap` 把 `<link>` 与 ready 标记带进新文档。包内 `lib/locale.ts` 与 `lib/font-loader.ts` 也已改用安全的 `Object.prototype.hasOwnProperty.call` 替代 `Object.hasOwn`。
- **无脚本可读兜底**：开启时随 `customCss` 注入 `styles/legacy-readable.css`，在 Chrome 86–87 补正文直接子块排版，并在回退样式未就绪或禁用脚本时退化为单栏文档流、隐藏需要 JS 的交互 chrome、保留原生答案折叠。
- **边界**：这是渐进增强方案——`:has()`、`@container` 等选择器与容器查询不做 polyfill；Pagefind 的 WASM 搜索在 Chrome 86 等极老浏览器上可能不可用。KaTeX 配置仍保持 `output: "mathml"`，绝不切换为 `"html"`。

### `mathmlFallback`

- 开启后 `MarkdownContent.astro` 调用 `initFolioMathFallback()`（`lib/kit/mathml-fallback.ts`）。它自门控检查三项条件：`perf.katexOutput === "mathml"`、浏览器 `typeof MathMLElement === "undefined"`、页面中确实存在带 TeX `<annotation>` 的 `<math>`。
- 只有同时满足这些条件的旧浏览器才会动态导入 `katex` 并单次注入 `katex.min.css`，把 `<math>` 替换为包在 `.folio-math-fallback` 容器中的 KaTeX HTML 输出；现代支持 MathML 的浏览器**下载 0 字节 KaTeX 客户端 JS**。视图切换 `astro:after-swap` 后自动对新页面再次执行。

### `browserNotice`

- 开启后自动把 `styles/browser-notice.css` 加入 `customCss`，并在 `PageFrame.astro` 挂载 `<BrowserNotice />`。
- 纯 UA 引擎检测（`lib/browser-detector.ts`）配合 `lib/browser-notice.ts` 的 `detectUaRisk` 与 `initFolioBrowserNotice`：针对应用内嵌浏览器（微信、QQ、微博、钉钉、飞书等）和版本过旧的浏览器弹出 `<dialog>` 提示。
- 下载建议来自 `lib/browser-downloads.ts`，提供对国内访问友好的浏览器官方下载链接，并为 Windows XP 等老系统提供 Supermium 选项与中英双语提示说明；提供带剪贴板回退方案的「复制页面链接」按钮；关闭弹窗支持「本次会话不再显示」与持久化「不再提醒」（`localStorage` 键 `folio-ua-risk-ignored:<kind>`，`kind` 为风险类型）。
- 对于连 `color-mix()` 都不支持的极旧浏览器，CSS 在 `@supports not (color: color-mix(...))` 下提供纯 CSS 可点击的回退提示徽标；跳过 `/print/` 路径与 iframe 环境，与字体字帖图集零耦合。

[返回顶层选项表](#顶层选项)

## Front matter 扩展

通过 `docsSchema({ extend: folioSchema })` 启用以下可选字段（配置代码见 [最小可用配置](#最小可用配置)）：

| 字段 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `tocCompact` | `[number, number]` | — | `[层级, 每 N 条]` 压缩连续同级 TOC 条目（`0` 表示最深层） |
| `printable` | `boolean` | — | `true` 时生成 `/print/...` 路由并显示打印入口；显式设 `false` 时在「问问 AI」与 MCP 提示词附加受保护约束（省略则视作普通文档） |
| `watermark` | `boolean` | — | 设为 `false` 时在当前页面打印预览中隐藏全局水印 |
| `copyable` | `boolean` | `true` | 是否允许复制正文与导出原始 Markdown（`false` 时启用禁选中与复制守卫，并在「问问 AI」与 MCP 提示词附加受保护约束） |
| `aiReadHref` | `string` | — | 覆盖「问问 AI」提示词中的原文 URL |
| `cover` | `image \| string` | — | 标题上方满宽封面横幅 |
| `contentPassword` | `string` | — | 配合 `encrypted: true` 启用构建期正文加密 |
| `foldQuestionHeadings` | `boolean` | `false` | 启用题目标题下内容折叠 |
| `tags` | `string[]` | `[]` | 标签列表，同时用于相关推荐匹配 |
| `pubDatetime` | `Date` | — | 发布日期，用于侧栏与分类排序 |
| `modDatetime` | `Date \| null` | — | 最近更新时间 |
| `unlisted` | `boolean` | `false` | 从侧栏、分类、RSS 与相关推荐中隐藏并输出 `noindex` |

[返回顶层选项表](#顶层选项)
