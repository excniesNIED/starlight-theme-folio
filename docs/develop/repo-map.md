# 仓库地图

> 本文替代单独的总架构册：目录职责在这里，行为细节进 [`../subsystems/index.md`](../subsystems/index.md)。

[English](repo-map.en.md) | 中文

## 当前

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

## 目标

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

## 职责

| 路径 | 职责 | 不放进来的东西 |
| --- | --- | --- |
| `packages/starlight-theme-folio/` | 可发布的主题包 | 演示内容、站点配置 |
| `docs/` | 演示站与文档三件套 | 私有文章、真题、密钥 |
| `scripts/` | 文档门禁、构建增强脚本 | 运行时逻辑 |
| `src/` | 演示站内容与本地覆写 | 应进包的主题源码 |

## 子系统

Header / Sidebar / TOC / ThemeSelect / Answers / Print / Search / Markdown / Kit 的职责与状态在 [`../subsystems/index.md`](../subsystems/index.md) 统一列出。
