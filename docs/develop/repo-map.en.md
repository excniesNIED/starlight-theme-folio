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
│   ├── subsystems/
│   └── ROADMAP.md
├── packages/starlight-theme-folio/
│   ├── package.json        # exports: "." / "./schema" / "./kit" / "./answers" / "./print" / "./categories" / "./build"
│   ├── index.ts            # plugin entry
│   ├── options.ts          # option schema and validation
│   ├── schema.ts           # front matter extensions
│   ├── i18n/               # en and zh-CN UI dictionaries
│   ├── assets/             # icons/*.svg and Maple Mono woff2
│   ├── styles/             # palette / fonts / base / layout / chrome / doc-prose / kit / answers / print
│   ├── lib/                # reader-prefs / fonts / toc / answers / categories / sliding-indicator / kit
│   ├── markdown/           # remark / rehype plugins
│   ├── build/              # prose-patch / data-store / optimize-svg / og
│   ├── components/         # Starlight overrides and 20 Kit components
│   └── routes/             # injected /search, /print, and /categories pages
└── scripts/                # zero-dependency docs and content gates
```

## Demo branch (`demo`)

Layers the demo Astro application on top of `main` without duplicating or modifying `packages/`:

```text
.
├── astro.config.mjs        # bilingual demo config consuming starlight-theme-folio
├── docs/DEMO-ROADMAP.md    # demo branch roadmap
├── public/                 # static favicon and demo assets
└── src/
    ├── content.config.ts   # docsSchema({ extend: folioSchema }) + repo docs loader
    ├── config/             # demo category tree
    ├── components/
    │   ├── DemoFooter.astro # wraps Folio Footer + deferred demo analytics
    │   └── art/            # Anthropic-style SVG illustrations
    ├── content/docs/       # landing, examples, changelog (en + zh)
    └── pages/              # 404 and custom demo routes
```

## Responsibilities

| Path | Branch | Responsibility | Never here |
| --- | --- | --- | --- |
| `packages/starlight-theme-folio/` | `main` | The publishable theme package | Demo content, site analytics, site config |
| `docs/` | `main` | Framework documentation triplets | Private articles, exam papers, credentials |
| `scripts/` | `main` | Documentation and content gates | Runtime logic |
| `astro.config.mjs` / `src/` | `demo` | Demo config, examples, illustrations, and footer tracking | Theme source that belongs in the package |

## Subsystems

Contract specifications for all 11 subsystems are indexed in [`../subsystems/index.en.md`](../subsystems/index.en.md).
