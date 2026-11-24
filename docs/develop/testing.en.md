# Verification

English | [中文](testing.md)

## Before committing

On the `main` branch:

```bash
bun install
bun run check
bun run lint
bun run format:check
bun run check:docs
```

On the `demo` branch, also build and type-check the demo site:

```bash
bunx astro build
bunx astro check
```

Any failure blocks delivery. For documentation-only changes, at least run `bun run check:docs`.

## Documentation changes

1. `bun run i18n:write` regenerates the pairing records.
2. `bun run check:docs` must pass: pairing, Chinese typography, and answer leaks.
3. Read both sides: same meaning, same structure, byte-identical code blocks.

## Build enhancement and large-document acceptance

| Switch | How to check | Pass criteria |
| --- | --- | --- |
| `perf.prosePatch` | Read build log and scroll benchmark | Applies on match; warns on miss without failing; ≤ 60 ms scroll frame on 58k nodes |
| `perf.katexOutput` / transitions | Inspect math-heavy and `transition:name` page payloads | HTML-only KaTeX cuts math-page brotli size by ~28%; inline transition CSS stays ≤ 0.2 MB |
| `build.og` | Compare one output against the design | 900×473, title within two lines, tags on one line |
| `build.optimizeSvg` | Pixel-compare two large images before and after | Maximum channel difference at most 1; `aria-labelledby` and `<desc>` intact |
| `print` | Export a long page to PDF and verify blocks | Screen tracks theme and fonts; PDF is black on white with no missing blocks |

## CI

- Every PR: install, type check, lint, format, `check:docs`, and `check:icons` gates.
- Weekly: a `starlight-latest` matrix building against the newest Starlight to catch internal coupling early.
- Planned CI enhancement: post-build scan for leaked CJK characters on non-`/zh` HTML routes.
- Releases are managed with Changesets (publishing currently on hold).
