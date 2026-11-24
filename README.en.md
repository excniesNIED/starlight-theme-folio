# Starlight Folio

> A paper-and-ink reading theme for Starlight: four accent schemes, a reader-settings panel, answer folding, and print export.

English | [中文](README.md)

**Status: extracted and publish-ready (release on hold).** The standalone theme package lives under `packages/starlight-theme-folio/`; npm publishing, demo deployment, and the upstream Starlight PR remain on hold (see [`CONTRIBUTING.md`](CONTRIBUTING.md)). Subsystem contracts live in [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md).

## What it includes

- **Four accent schemes + system**: gray, green, cream, dark. `ThemeSelect` is a project-styled dropdown menu, not a native `<select>`.
- **Reader settings**: content width, visible columns, font size, paragraph spacing, persisted locally.
- **Font switching**: five Chinese choices (Song / Neo ZhiSong / Hei / Maple CN / WenKai) and three Western choices (serif / sans / mono), all woff2 and loaded on demand.
- **Answer folding**: the `<details data-answer>` contract, a three-state toolbar toggle, and an end-of-page summary.
- **Print export**: a standalone print shell; the screen preview follows the theme, exported PDFs stay black on white.
- **Component library**: 20 MDX components including Tabs, Steps, FileTree, cards, and a timeline.
- **Bilingual**: the theme ships en / zh-CN copy; language switching reuses Starlight's built-in `LanguageSelect`.

## Repository layout

```text
.
├── AGENTS.md                        # Collaboration and code rules (Chinese)
├── docs/                            # Documentation (Chinese source + English mirror)
│   ├── i18n/                        # Pairing contract, translation rules, terminology
│   ├── user/                        # Install, configuration, usage
│   ├── develop/                     # Repository map, build and verification
│   ├── reference/                   # Options and CSS tokens
│   └── subsystems/                  # Subsystem index and contracts
├── packages/starlight-theme-folio/  # Theme package source and public exports
├── scripts/                         # Documentation and content gates
├── THIRD-PARTY-LICENSES.md          # Third-party asset license inventory
└── .github/workflows/               # CI, release, and Starlight latest matrix
```

The interactive demo app (`astro.config.mjs`, `src/**`, `public/**`) lives on the `demo` branch and consumes `packages/starlight-theme-folio/` directly.

## Local verification

```bash
bun install
bun run check
bun run lint
bun run format:check
bun run check:docs
```

`check:docs` runs the three gates: bilingual pairing, Chinese typography, and answer leaks.

## Documentation

- First contact: [`docs/user/index.en.md`](docs/user/index.en.md)
- Changing code: [`docs/develop/index.en.md`](docs/develop/index.en.md)
- Looking up options: [`docs/reference/options.en.md`](docs/reference/options.en.md)
- Changing one surface: [`docs/subsystems/index.en.md`](docs/subsystems/index.en.md)
- Writing docs: [`docs/i18n/README.en.md`](docs/i18n/README.en.md)
- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md)

## License

MIT. Third-party assets (Maple Mono, icons, components taken from Starlight) are listed in `THIRD-PARTY-LICENSES.md`.
