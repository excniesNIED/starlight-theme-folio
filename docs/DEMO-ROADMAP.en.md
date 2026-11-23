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
| Landing, example, and changelog pages | Articles, exam papers, or images carried over from BrushUp |
| Demo icons and illustrations (see the illustration section) | Font files shipped in the npm package (they live on main) |
| Screenshots, deploy config, and demo-only deferred footer analytics (never in main) | Credentials, image-host secrets, private-site analytics IDs |

## 3. Site structure

- `/`: hero, six core capability cards with illustrations, and tabbed install command.
- `/docs`: a loader reads the repository `docs/` one to one and indexes them for search.
- `/examples`: live interactive showcases plus five categorized Kit component guides.
- `/use-mcp` and `/changelog`: visitor MCP guide and release changelog.
- `/zh/**`: Chinese mirror.

## 4. Relationship with main

- Sync direction is `main` → `demo`; theme work lands on main first, then rebases into demo.
- `docs/**` conflicts resolve in favour of main; the demo never edits documentation on its own.
- Demo-only fixes stay on demo and are not merged back.

## 5. Phases

| Phase | Contents | Done when |
| --- | --- | --- |
| D0 | Take over the Astro app (`astro.config.*`, `src/**`, `public/**`) | `bunx astro build` passes |
| D1 | Landing page, four feature illustrations, hero, empty state | Both colour schemes look right |
| D2 | The nine `/examples` pages | Every page is interactive and shows print and font switching |
| D3 | `/docs` loader, `/changelog`, `/zh` mirror | Docs match the repository and language switching works |
| D4 | Screenshots, OG, deploy config (deployment deferred) | One 1280×720 light and one dark screenshot |

## 6. Gates

- Run `bunx astro build` and `bun run check:docs` for every change.
- Check every screenshot: no private articles, exam papers, or site logos.
- Footer copyright, social links, and deferred Umami analytics are configured purely via `footer` in `astro.config.mjs` without overriding the theme Footer component.

## 7. Commits

- Split by module, English messages, matching main.
- Scopes: `demo` / `landing` / `examples` / `docs` / `assets` / `deploy`.
