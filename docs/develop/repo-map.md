# 仓库地图

> 本文替代单独的总架构册：目录职责在这里，行为细节进 [`../subsystems/index.md`](../subsystems/index.md)。

[English](repo-map.en.md) | 中文

## 主分支（`main`）

```text
.
├── AGENTS.md
├── CONTRIBUTING.md
├── LICENSE
├── THIRD-PARTY-LICENSES.md
├── README.md / README.en.md
├── .changeset/
├── .github/
├── docs/
│   ├── i18n/
│   ├── user/
│   ├── develop/
│   ├── reference/
│   └── subsystems/
├── packages/starlight-theme-folio/
│   ├── package.json        # exports: "." / "./schema" / "./kit" / "./answers" / "./print" / "./categories" / "./build" / "./locale" / "./i18n" (+ wildcard subpaths)
│   ├── index.ts            # plugin entry, integration hooks, root barrel exports (links / toast / smooth-details / compat)
│   ├── options.ts          # FolioUserOptions types and resolveFolioOptions defaults (links, adsense, compat, groups, llms/mcp)
│   ├── schema.ts           # front matter extensions
│   ├── i18n/               # en and zh-CN UI dictionaries
│   ├── assets/             # 136 icons/*.svg, Maple Mono, and Latin Modern Math woff2
│   ├── styles/             # theme CSS: palette / fonts / base / layout / chrome / doc-prose / callout / mathml / select-dropdown /
│   │                       # kit / kit-base / kit-new / kit-buttons / kit-enhance / file-tree / answers / tables / toast /
│   │                       # sidebar-lazy / browser-notice / print / mindmap / scrollbar
│   ├── lib/                # core helpers: reader-prefs / fonts / toc / mobile-nav / select-dropdown / related / url-prediction /
│   │                       # answers / categories / ai-prompts / locale / tags / watermark / umami-stats / popover-manager /
│   │                       # links (external & shortcut entries) / table-layout / sidebar-data / sidebar-client / seo-meta /
│   │                       # browser-detector / browser-downloads / browser-notice
│   │   ├── mindmap/        # MindMap layouts and SVG / raster / PDF / offline-HTML exporters
│   │   └── kit/            # Kit client controllers & plugins: remark-prompt / audio-player / fuse-button / cloud-providers /
│   │                       # file-tree / card-grid / toast / smooth-details / objective-answer / enhance-init / mathml-fallback
│   ├── markdown/           # remark / rehype plugins (index.ts incl. remarkPrompt, includes, marker, table-layout, card-grid, mermaid, mindmap)
│   ├── build/              # prose-patch / data-store / optimize-svg / og / llms / mcp-index / content-index / mdx-degrade /
│   │                       # color-mix-fallback / compat-vite / legacy-layer-css / mcp-server
│   ├── components/         # 26 Starlight override .astro files (incl. Head, Footer, PageFrame, Sidebar, MarkdownContent, BrowserNotice)
│   │   └── kit/            # 37 Kit components (incl. AudioPlayer, LayerCard, CopyPrompt, FuseButton, ButtonGroup, FileTreeFolder, FileTreeFile)
│   ├── print/              # print subpath helpers
│   └── routes/             # injected routes: search / print / categories-index / categories-branch / archives / tags-* / mindmap /
│                           # raw-md / robots.txt / rss.xml / mcp / sidebar-data.json
└── scripts/                # zero-dependency docs, icon, and content gates
```

## 演示分支（`demo`）

在 `main` 的基础上额外包含演示站 Astro 应用，不复制或改写 `packages/`：

```text
.
├── astro.config.mjs        # bilingual demo config consuming starlight-theme-folio
├── public/                 # static favicon and demo assets
└── src/
    ├── content.config.ts   # docsSchema({ extend: folioSchema }) + repo docs loader
    ├── config/             # demo category tree
    ├── components/
    │   ├── DemoHome.astro  # bilingual splash hero and feature showcase
    │   └── art/            # Anthropic-style SVG illustrations
    ├── content/docs/       # landing, examples, changelog, use-mcp (en + zh)
    └── pages/              # 404 and custom demo routes
```

## 职责

| 路径 | 分支 | 职责 | 不放进来的东西 |
| --- | --- | --- | --- |
| `packages/starlight-theme-folio/` | `main` | 可发布的主题包 | 演示内容、站点统计、站点配置 |
| `docs/` | `main` | 框架文档三件套 | 私有文章、真题、密钥 |
| `scripts/` | `main` | 文档与内容门禁 | 运行时逻辑 |
| `astro.config.mjs` / `src/` | `demo` | 演示站配置、示例、插画与站点统计配置 | 应进包的主题源码 |

## 子系统

全部 12 个子系统的契约文档统一索引在 [`../subsystems/index.md`](../subsystems/index.md)。
