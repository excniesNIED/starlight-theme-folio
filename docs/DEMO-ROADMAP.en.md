# Demo branch plan

> This file lives on the `demo` branch only. The main-branch plan is [`ROADMAP.en.md`](ROADMAP.en.md).

English | [中文](DEMO-ROADMAP.md)

## 1. Branch responsibility

- `demo` holds the demo site only: the Astro app, demo content, landing page, icons and illustrations, screenshots, and deploy config.
- Theme source lives in `packages/starlight-theme-folio/` on `main`; the demo consumes it as a workspace dependency and never copies or edits it.

## 2. Content boundary

| Allowed | Forbidden |
| --- | --- |
| Demo config and routes (`astro.config.*`, `src/pages`, `src/content`) | Theme components, styles, library code |
| Landing, guide, component, and changelog pages | Articles, exam papers, or images carried over from BrushUp |
| Demo icons and illustrations (see the illustration section) | Font files shipped in the npm package (they live on main) |
| Screenshots and deploy config | Credentials, image-host secrets, analytics IDs |

## 3. Site structure

- `/`: hero, feature illustrations, install command.
- `/getting-started`, `/writing`, `/reading`, `/features`, `/ai`: task-oriented guides with inline live examples.
- `/components`: 37 Kit component reference pages in five families.
- `/reference`: configuration options, front matter, design tokens.
- `/changelog`, `/about`: release notes and about/FAQ.
- `/zh/**`: Chinese mirror.

## 4. Relationship with main

- Sync direction is `main` → `demo`; theme work lands on main first, then rebases into demo.
- Repository `docs/**` is contributor documentation and conflicts resolve in favour of main; the demo's product docs live natively in `src/content/docs/` and are no longer mounted from `docs/`.
- Demo-only fixes stay on demo and are not merged back.

## 5. Phases

| Phase | Contents | Done when |
| --- | --- | --- |
| D0 | Take over the Astro app (`astro.config.*`, `src/**`, `public/**`) | `bunx astro build` passes |
| D1 | Landing page, four feature illustrations, hero, empty state | Both colour schemes look right |
| D2 | Task-oriented guides and component reference | Every page has interactive live examples with print and font switching |
| D3 | Bilingual pairing and legacy redirects | en/zh structures match and old URLs 301 to new routes |
| D4 | Screenshots, OG, deploy config (deployment deferred) | One 1280×720 light and one dark screenshot |

## 6. Gates

- Run `bunx astro build` and `bun run check:docs` for every change.
- Check every screenshot: no private articles, exam papers, or site logos.
- Aggregate pages (categories/archives/tags/search) set `pagefind: false`; content pages are indexed.

## 7. Commits

- Split by module, English messages, matching main.
- Scopes: `demo` / `landing` / `guides` / `components` / `docs` / `assets` / `deploy`.
