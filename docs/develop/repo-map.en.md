# Repository map

> This page replaces a separate architecture volume: directory responsibilities live here, behaviour details live in [`../subsystems/index.en.md`](../subsystems/index.en.md).

English | [中文](repo-map.md)

## Main branch (`main`)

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

## Demo branch (`demo`)

Layers the demo Astro application on top of `main` without duplicating or modifying `packages/`:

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

## Responsibilities

| Path | Branch | Responsibility | Never here |
| --- | --- | --- | --- |
| `packages/starlight-theme-folio/` | `main` | The publishable theme package | Demo content, site analytics, site config |
| `docs/` | `main` | Framework documentation triplets | Private articles, exam papers, credentials |
| `scripts/` | `main` | Documentation and content gates | Runtime logic |
| `astro.config.mjs` / `src/` | `demo` | Demo config, examples, illustrations, and analytics config | Theme source that belongs in the package |

## Subsystems

Contract specifications for all 12 subsystems are indexed in [`../subsystems/index.en.md`](../subsystems/index.en.md).
