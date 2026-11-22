# Verification

English | [中文](testing.md)

## Before committing

```bash
bun install
bunx astro build
bunx astro check
bun run lint
bun run format:check
bun run check:docs
```

Any failure blocks delivery. For documentation-only changes, at least run the last command.

## Documentation changes

1. `bun run i18n:write` regenerates the pairing records.
2. `bun run check:docs` must pass: pairing, Chinese typography, and answer leaks.
3. Read both sides: same meaning, same structure, byte-identical code blocks.

## Build enhancement acceptance

| Switch | How to check | Pass criteria |
| --- | --- | --- |
| `build.og` | Compare one output against the design | 900×473, title within two lines, tags on one line |
| `build.prosePerfPatch` | Read the build log | Applied on match; a missing source only warns, never fails |
| `build.optimizeSvg` | Pixel-compare two large images before and after | Maximum channel difference at most 1, ARIA references intact |

## CI (planned)

- Every PR: install, build, type check, lint, format, i18n gate.
- Weekly: a `starlight-latest` matrix that builds the demo against the newest Starlight to catch internal coupling early.
- Run each build enhancement once enabled, and confirm no side effects while all default to off.
