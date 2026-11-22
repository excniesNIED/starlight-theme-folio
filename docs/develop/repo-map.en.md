# Repository map

> This page replaces a separate architecture volume: directory responsibilities live here, behaviour details live in [`../subsystems/index.en.md`](../subsystems/index.en.md).

English | [中文](repo-map.md)

## Current

```text
.
├── AGENTS.md
├── astro.config.mjs
├── docs/
├── package.json
├── patches/
├── scripts/i18n-check.mjs
└── src/
    ├── content.config.ts
    └── content/docs/index.md
```

## Target

```text
.
├── packages/starlight-theme-folio/
│   ├── index.ts            # plugin entry
│   ├── components/         # Starlight overrides
│   ├── markdown/           # remark / rehype plugins
│   ├── styles/             # palette / layout / chrome / prose / kit
│   ├── assets/             # icons and fonts
│   ├── lib/                # toc, reader prefs, answers
│   └── schema.ts           # front matter extensions
├── docs/                   # demo site + documentation
├── scripts/                # zero-dependency gates and build helpers
└── src/                    # demo content and local overrides
```

## Responsibilities

| Path | Responsibility | Never here |
| --- | --- | --- |
| `packages/starlight-theme-folio/` | The publishable theme package | Demo content, site config |
| `docs/` | Demo site and documentation triplets | Private articles, exam papers, credentials |
| `scripts/` | Documentation gates and build helpers | Runtime logic |
| `src/` | Demo content and local overrides | Theme source that belongs in the package |

## Subsystems

Responsibilities and status for Header / Sidebar / TOC / ThemeSelect / Answers / Print / Search / Markdown / Kit are listed in [`../subsystems/index.en.md`](../subsystems/index.en.md).
