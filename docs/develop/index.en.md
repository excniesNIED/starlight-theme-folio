# Development documentation

> Mandatory code rules are in [`../../AGENTS.md`](../../AGENTS.md); directory responsibilities are in [`repo-map.en.md`](repo-map.en.md).

English | [中文](index.md)

## Current state

The repository only holds the minimal Astro + Starlight scaffold: `astro.config.mjs`, `src/content.config.ts`, and one home page. Theme source, `packages/starlight-theme-folio/`, and demo content are not in place yet. Implementation order is in [`../ROADMAP.en.md`](../ROADMAP.en.md).

## Workflow

1. Decide where the change belongs: theme source, demo site, docs, or build scripts.
2. Make the change and update the documentation triplet (Chinese, English, record).
3. Run the gates in [`testing.en.md`](testing.en.md).
4. Commit with Conventional Commits; one commit does one thing.

## Common commands

```bash
bun install
bunx astro build
bunx astro check
node scripts/i18n-check.mjs --check
```

`bun run build` still points at BrushUp's site pipeline and has not been rewritten; verify with `bunx astro build`.

## Boundaries

- **Theme source**: goes to `packages/starlight-theme-folio/`, assembled by the plugin entry.
- **Demo site**: goes to `docs/`, with original content only — no private articles or screenshots.
- **Documentation**: goes to `docs/{user,develop,reference,subsystems}` and follows the i18n contract.
- **Build scripts**: go to `scripts/`, prefer zero dependencies; justify any new dependency in the commit message.
