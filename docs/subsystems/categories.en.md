# Multi-level categories

> Status: finalized. The theme provides category pages, cards, subcategory trees, link attachment, and sidebar grouping; the category tree and link data belong to the site.

English | [中文](categories.md)

## Data shape

The site owns a recursively nested category tree (nesting is not capped at three levels; visual styling tiers are `is-l2`, `is-l3`, and `is-l4`). Each `path` segment is normalized by `slugifySegment` to match the full-path keys in `buildCategoryIndex`. Nodes may declare `translations` labels and a `redirectTo` target; link entries attach to full category paths through the `links` option without placeholder Markdown files.

```ts
export interface FolioCategoryNode {
  name?: string;
  translations?: Record<string, string>;
  path: string;
  children?: FolioCategoryNode[];
  redirectTo?: string;
}

export interface FolioCategoryGroup {
  id: string;
  title: string;
  translations?: Record<string, string>;
  categories: string[];
  upcoming?: string[];
}

export interface FolioLinkEntry {
  id: string;
  title: string;
  href: string;
  category: string;
  aliases?: string[];
  target?: "_blank" | "_self";
  description?: string;
  translations?: Record<string, string>;
  pubDatetime?: string;
  tags?: string[];
  badge?: string;
  placement?: { sidebar?: boolean; category?: boolean; feed?: boolean };
  draft?: boolean;
}
```

`resolveCategoryName` looks up `translations` in exact-locale, lowercase-locale, then base-language order, falling back to `name` (or `path` if empty). `redirectTo` accepts either a full category path or a parent-relative sibling segment name (normalized per segment via `slugifySegment`), and its target must exist in the tree. Redirect chains follow to the final non-redirect node; cycles, broken targets, and self-loops resolve to `undefined`.

Article membership still comes from `resolveCategoryFromId` doing **longest-prefix matching** on the document id after stripping the locale prefix and `contentPrefix` (ignoring `_`-prefixed segments and a trailing `index`), independent of front matter category fields. `resolveCategoryChainFromId` returns the full ordered ancestor chain from top level to deepest match. Documents that match no configured node resolve to the fallback category (default `{ path: "others", name: "Others" }` with `matched: false`), whereas category routes and `buildCategoryIndex` only expose nodes explicitly present in the tree.

## Routes and redirects

| URL | Contents |
| --- | --- |
| `/categories` | Top-level overview: `.folio-cats-grid` CSS multi-column cards by default, or grouped boards when `categories.groups` is set |
| `/categories/{l1}` and deeper | Breadcrumbs, semantic `<h1>` with total, child `CategorySubTree` trees, and current-category direct items; leaf pages show the whole subtree list |
| `/categories/{redirectPath}` | No static page generated; served by Astro `redirects` pointing to the final target category URL |

The mounted prefix is `categories.basePath` (default `/categories`) localized via `localizePath`. During `astro:config:setup`, the plugin merges three redirect sources in order: `...linkRedirects` (`getLinkAliasRedirects` from link `aliases`), `...categoryRedirects` (`collectCategoryRedirects` from `redirectTo`), then `...config.redirects` (host config), so host keys always win on collision. Category redirects also emit `/<locale><from>` to `/<locale><to>` pairs for each non-root locale; link `aliases` only emit their literal paths and are never locale-prefixed automatically. Legacy URLs that are neither link `alias` entries nor `redirectTo` nodes remain the site's responsibility.

`categories-branch.astro` `getStaticPaths` iterates `getAllCategoryPaths` but skips nodes with `redirectTo`. Breadcrumb links to redirect ancestors point to the resolved target path, and redirect child branches render as direct link rows to that target. Category pages keep `template: "splash"`, `pagefind: false`, and a root `data-pagefind-ignore` container, with no `data-pagefind-body` inside. Both document and link collections exclude `draft`, `unlisted`, and `template: "splash"` entries and are scoped by current locale, `contentPrefix`, and `skipTopLevel`.

## CategoryCard three-mode card

### Three modes and visual rhythm

`CategoryCard.astro` (ported from BrushUp `6eaee919`) picks one of three modes from `subs = subcats` length instead of capping at 8 pills or 4 posts:

| Condition | Rendered structure and behavior |
| --- | --- |
| `subs.length >= 5` (`CHIP_MIN = 5`) | `ul.folio-cat-card__subs.folio-cat-card__subs--chips` (`data-folio-sub-chips`) flex-wrap pill list; each `li.folio-cat-card__chip[data-folio-sub]` shows only the subcategory name in a `var(--tile-row)`-high pill with border, `--folio-pill-shadow`, and a single-line ellipsis label |
| `1–4` subcategories | `ul.folio-cat-card__subs.folio-cat-card__subs--rows` vertical full-width bordered rows, each `var(--tile-row)` high; left `.folio-cat-card__sub-name` ellipsizes, right `.folio-cat-card__sub-count` shows the localized count, and `sub.isExternal` adds an `iconHref("external-link")` icon |
| `0` subcategories | `<ol class="folio-cat-card__posts">` renders `posts.slice(0, 3)` (up to 3 latest entries); each row is `var(--tile-row)` high with a two-digit `.folio-cat-card__post-idx` (`01`, `02`, `03`, `aria-hidden="true"`), single-line ellipsis title, optional external-link icon, and optional `.folio-cat-card__post-date` (`post.dateLabel`); adjacent rows draw a 1px `var(--sl-color-hairline)` divider centered in the 6px gap via `li + li::before` |

The card root is `<Tag class="folio-cat-card not-content">`: `as` defaults to `"article"`, and callers pass `"li"` inside a grouped `<ul>`. Rhythm tokens are `--tile-row: 2.375rem` (38px) and `--tile-gap: 0.375rem` (6px); the card itself is a vertical flex column with `0.625rem` gap, `0.875rem 1rem 0.75rem` padding, `var(--folio-radius-lg, 12px)` radius, `transparent` background, `box-shadow: var(--folio-card-shadow, none)`, and `box-shadow: none !important` in print, with an accent border on hover. `.folio-cat-card__title` is a single-line ellipsis whose link turns accent color with a 4px-offset dashed underline on hover.

The footer is an enter pill link `<a class="folio-cat-card__enter">` (`margin-block-start: auto`, `var(--tile-row)` height, full pill radius, `--folio-pill-shadow`) pairing its label with `iconHref("arrow-right")` on the right.

Chip folding to three rows is pure client-side progressive enhancement:

- **No-JS fallback**: SSR emits every `li[data-folio-sub]` without `hidden`; only the trailing `li.folio-cat-card__chip--more[data-folio-more][hidden]` starts hidden, so without JS all subcategory chips are visible. The card has no dedicated print-unfold script; its `@media print` rule only removes the card shadow.
- **Three-row clamp**: `layoutChips` first unhides all sub items and hides `more`, counting rows by distinct `Math.round(offsetTop)` values. When there are more than `MAX_ROWS = 3` rows, it reveals the dashed more pill and decreases visible sub items until visible items plus `more` fit in 3 rows. The more label comes from `data-more-template` (replaces `{count}` when present, otherwise `${count} ${template}`, where the count is the number of hidden items). Elements on the last visible row receive `.is-last` (`flex-grow: 0`) so they do not stretch. The more pill links to the card's `href`.
- **Relayout and lifecycle**: `ResizeObserver` observes each `<ul>` and relayouts only when its width changes and stays above 0; `document.fonts.ready` re-layouts still-connected lists once fonts settle. The script calls `setupChips` on initial load and `astro:page-load`, and disconnects the observer and clears `data-folio-chips-ready` on `astro:before-swap`.

### Props, label templates, and transition names

Preserved props are `name`, `href`, `totalCount`, `subcats`, `posts`, `subcatsCountLabel`, `pagesCountLabel`, `countLabel`, `browseLabel`, and `skipMorph`. New and extended items:

- `as?: "article" | "li"`: root tag, default `"article"`.
- `moreCountLabel?: string`: `{count}` template for the more chip, defaulting to `folio.categories.more` (`更多 {count} 个` in Chinese, `{count} more` in English).
- `enterLabel?: string`: footer pill label, resolved as `enterLabel ?? browseLabel ?? folioT(Astro.locals, "folio.categories.enter")`; `categories-index.astro` passes `folio.categories.enter` explicitly.
- `countLabel?: string`: when it contains `{count}`, it formats both the header `totalCount` and row-mode subcategory counts (row counts fall back to the bare number when omitted). Header precedence: if `countLabel` is set, use its replaced string (or the literal template when it has no `{count}`); otherwise `pagesCountLabel ?? subcatsCountLabel ?? String(totalCount)`. Subcategory row counts never use `pagesCountLabel`.
- `subcats` items (`CategoryCardSubcat`) are `{ href, name, count, isExternal?, target?, rel?, redirect? }`; `posts` items (`CategoryCardPost`) are `{ href, title, dateLabel?, isExternal?, target?, rel? }`. Item `target` and `rel` pass straight to `<a>`. Chips mode does not render an extra external icon, while rows and posts modes draw an external SVG when `isExternal` is true.

Transition names come from `toTransitionName`: keys in `skipMorph` or already claimed by `claimMorph` inside this card are skipped. `subcats` and `posts` items receive `transition:name` plus `transition:animate="initial"` only when `!item.isExternal && item.target !== "_blank"`; external and `_blank` links omit both. The more pill and footer `.folio-cat-card__enter` do not carry `transition:name`.

## CategorySubTree and PostRows

### CategorySubTree

`CategorySubTree.astro` (ported from BrushUp `10103b2a`) takes a `branch: CategoryTreeBranch`:

- **Level tiers**: `branch.level <= 2` uses `is-l2` (gray summary bar, `caret-right` arrow rotating 90°, `2px` solid left rail; the summary itself keeps `background: var(--sl-color-gray-6)` and its count badge uses `var(--sl-color-bg)`); `level === 3` uses `is-l3` (accent dot, `1px` dashed rail); `level >= 4` uses `is-l4` (hollow dot, `1px` dashed rail).
- **Collapsed by default, propagated recursively**: `defaultOpen` now defaults to `false`. `<details open={defaultOpen} data-folio-cat-branch>` and recursive `<Astro.self defaultOpen={defaultOpen}>` pass the exact same value down, so all `<details>` subcategory branches start collapsed unless the caller explicitly passes `defaultOpen={true}`.
- **Direct posts versus child branches**: a branch's own `branch.directPosts` render at the top of its `.folio-cat-body` in `.folio-table-grid` (preceded by `<h4 class="folio-cat-subhead">{otherLabel}</h4>` when it also has children), followed by recursive child `<Astro.self>` nodes — so a branch's direct posts sit outside its **children's `<details>` blocks**. At the page level in `categories-branch.astro`, the current category's `directRowItems` render in a separate `<section class="folio-cat-leaf">` outside all child `<CategorySubTree>` trees; leaf pages or branches without visible child branches render `leafRowItems` for the whole subtree with `PostRows`.
- **1/2/3-column post grid**: `bestCols` picks the column count in `1..3` that minimizes trailing empty cells (preferring 3 on ties) and writes `--cols` and `--last-span`. Layout is 1 column on narrow screens, up to 2 columns at `>=48rem`, and full `--cols` at `>=64rem` with end-span rules. Each item link carries a title, optional `.folio-table-badge`, external icon, and `<time>` date, or falls back when undated to `externalLabel || undatedLabel` for external items and `undatedLabel` for internal items.
- **Direct link rows for redirects and external branches**: when `branch.redirectHref` or `branch.isExternal` is set, the component renders `<div class="folio-cat-redirect-wrap"><a class="folio-cat-redirect">…</a></div>` instead of `<details>`, with `href` = `redirectHref ?? branch.href`, `target` and `rel` forwarded, followed by count, optional badge (`redirectLabel || branch.badge`), and arrow (`iconHref("external-link")` for external branches, `iconHref("arrow-right")` for internal redirects).

New fields and props:

- `CategoryTreeBranch` adds optional `redirectHref`, `redirectLabel`, `isExternal`, `target?: "_blank" | "_self"`, `rel`, and `badge` alongside `name`, `href`, `level`, `totalCount`, `children`, and `directPosts`.
- `directPosts` items (`CategoryTreePostItem`) are `{ href, title, date?, isExternal?, target?, rel?, badge? }`.
- Props add `externalLabel` (default `""`, undated external fallback text; routes pass `folio.links.external`) and `skipMorph?: string[]`; existing props are `branch`, `otherLabel`, `countUnitTemplate` (default `"{count}"`, routes pass `labels["folio.categories.countUnit"]`), `undatedLabel`, and `defaultOpen`.

Visual and motion contract: L2 summary, `.folio-cat-redirect`, and `.folio-table-grid` use `box-shadow: var(--folio-card-shadow, none)` micro-shadows, all removed with `box-shadow: none !important` in print. Hovering summary names, redirect rows, or grid links adds no gray-6 background fill (the resting L2 summary background itself is unchanged); titles turn accent color with a dashed underline at 4px offset. Branch names, direct link rows, and grid items also receive `transition:name` (with `transition:animate="initial"`) only when not `isExternal`, not `_blank`, and their `toTransitionName` key is absent from `skipMorph`.

### PostRows

`PostRows.astro` renders the compact date-grouped list (`.folio-day-list` wrapper, `.folio-day` sections, `.folio-day-date` label, `.folio-day-posts` list):

- `PostRowItem` extends the original `id`, `href`, `title`, `description?`, `pubDatetime?`, `categoryName?` with optional `isExternal`, `target?: "_blank" | "_self"`, `rel`, `badge`, and `undatedLabel`. Items without a valid `pubDatetime` group by `__undated__:${post.undatedLabel ?? undatedLabel}`, so undated items with different fallback labels form separate inner groups.
- Props: `showCategory` (category label above title), `latest` (default `false`; when `true`, badges the first item with `latestLabel` in `ink`), `showYear` (default `true`), `latestLabel`, `undatedLabel`, `morph` (default `false`), `skipMorph`, and `lang` (controls month/day formatting and BCP-47 locale).
- External items (`isExternal`) append an `iconHref("external-link")` icon (`.folio-day-ext-icon`) after the title, render `badge` as a `note` badge, and forward `target` and `rel` onto `<a class="folio-day-link">`.
- Transition names are only produced when `morph: true` and the item is neither `isExternal` nor `_blank`, excluding both `collectDuplicateTransitionNames` duplicates and `skipMorph` entries.
- Visually `.folio-day-list` uses `box-shadow: var(--folio-card-shadow, none)` and `box-shadow: none !important` in print. Hover or focus on `.folio-day-link` adds no gray-6 background; it only turns the link and `.folio-day-title` accent color and gives the title a dashed underline at 4px offset. At `>=48rem` it is a `5.5rem` sticky date column plus a 2-column grid; below `48rem` a sticky top date bar over a single column.

## links integration

### Placement selectors and config validation

`links` are validated and resolved against `categories.tree` at plugin setup by `resolveLinkEntries` into `ResolvedFolioLinkEntry[]` (exposed to routes via `virtual:starlight-theme-folio/config`). `placement.sidebar`, `placement.category`, and `placement.feed` all default to `true` and can be toggled independently. `draft: true` entries are skipped. Validation throws build-time errors naming the offending entry when `id` or `title` is empty, `id` is duplicated, `href` is neither an `http(s)://` URL nor a `/`-rooted internal path, `category` is not an existing full path in `categories.tree`, an `alias` is not `/`-rooted/non-root/unique, or `pubDatetime` is unparseable. `http(s)` links always get `isExternal: true`, `target: "_blank"`, and `rel: "noopener noreferrer"`; internal shortcuts default to `_self` (`_blank` also sets `rel: "noopener noreferrer"`). Selectors in `lib/links.ts` read the resolved entries:

- `getSidebarLinks(links, categoryPath)`: `placement.sidebar` with exact normalized `category` match.
- `getCategoryLinks(links, categoryPath)`: `placement.category` with exact `category` match.
- `getSubtreeCategoryLinks(links, categoryPath)`: `placement.category` whose `category` equals or lies under `categoryPath/` (subtree inclusive).
- `getFeedLinks(links)`: all entries with `placement.feed`.
- `getLinkAliasRedirects(links)`: maps every `alias` to `entry.href` for merging into Astro `redirects`.

### Category and feed merging

`categories-index.astro` automatically merges `placement.category` links into cards: a card's `totalCount` is subtree documents plus `getSubtreeCategoryLinks` links, and each subcategory's `subcats` count likewise includes its subtree links (zero-count subcategories are omitted from `subcats`). When no `subcats` remain, card `posts` candidates combine subtree documents and subtree links sorted by timestamp descending (undated links use `0`), with link `dateLabel` set to `YYYY-MM-DD` or, for undated external links, `labels["folio.links.external"]` (`外部链接`). Cards receive `countLabel` from `folio.categories.countUnit` (`{count} 篇` in Chinese, `{count}` in English) and labels from `browseAll`, `more`, and `enter`.

`categories-branch.astro` distinguishes direct versus subtree merging:

- A branch node's `directItems` and the current page's `directRowItems` merge exact-category `getCategoryLinks` with direct docs, sorted by time descending. `leafRowItems` (subtree totals and the leaf page listing) instead uses `getSubtreeCategoryLinks` with `isAncestorOrSelf` to include descendant links. Undated external links get `undatedLabel: labels["folio.links.external"]` from `toLinkRow` (and `externalLabel` fallback in `CategorySubTree`), carrying `isExternal`, `target`, `rel`, and `badge`.
- The branch header count uses `leafRowItems.length` (unique subtree docs plus subtree links) formatted with `folio.categories.pagesCount`. A regular branch's `CategorySubTree` `totalCount` is `directItems.length` plus the sum of child branch `totalCount` values.
- A `redirectTo` child branch with a valid target chain and a non-empty target subtree returns from `buildBranch` with `redirectHref` and `href` both pointing to `` `${basePath}/${targetPath}` ``, `redirectLabel` set to `labels["folio.links.redirectBadge"]` (`跳转` / `Jump`), the target subtree `totalCount`, and empty `children`/`directPosts` — rendering as a `.folio-cat-redirect` direct row rather than `<details>`.
- **Expand/collapse toolbar**: shown only when `branch && branch.children.length > 0` and `hasCollapsibleChildren` (exact check `branch.children.some(c => !c.redirectHref)` — at least one immediate child branch is not a redirect row and therefore renders `<details>`). Its buttons operate all `[data-folio-cat-branch]` `<details>` elements under the page root (including nested ones) and keep `expand.disabled = allOpen` and `collapse.disabled = allClosed` synced via a capture-phase `toggle` listener. The route passes `defaultOpen={false}` and `skipMorph` explicitly. When only redirect child rows exist, those rows still render above the page's direct items while the toolbar stays hidden.

`placement.feed` links flow into archives and tags (from the resolved `folioConfig.links`):

- `/archives` (`routes/archives.astro`): `getFeedLinks` merge with `filterDocsForFeed` docs into `mergedRows`, sorted by `pubDatetime` timestamp descending (undated links use `0`, ties break by `row.id` lexicographically). `totalCount` includes links and drives the page lead and `seo.aggregateDescriptions` description. Dated items group into descending UTC year sections; all undated items collect into the trailing `folio.postRows.undated` section. Inside it, `PostRows` subgroups by each item's `undatedLabel`, so undated external links display `folio.links.external` as their group label while undated internal links use `folio.postRows.undated`. `PostRows` renders the external arrow icon, `target`/`rel`, and `badge`, omitting `transition:name` on external and `_blank` items.
- `/tags` and tag detail pages: `tags-index.astro`, `tags-detail.astro`, and `tags-detail-localized.astro` convert `getFeedLinks` into `ArchiveTagDoc` stubs with `id: "link:<id>"`, `tags`, and `pubDatetime` and pass them into `collectTagBuckets`. Link `tags` therefore create or enlarge tag buckets, and both bucket membership and `getStaticPaths` include those links; buckets sort by entry count descending, then localized tag name. `TagDetailView` accepts `links` or `linkIds` (resolved back against `getFeedLinks`) and merges link rows with post rows in `PostRows` sorted by `getDocPubTime` descending. Its total and count label use `posts.length + effectiveLinks.length`, with the same external-link icon and undated-label fallbacks as `/archives`.

## categories.groups multi-board index

When `categories.groups` is non-empty and at least one non-empty group survives modeling, `/categories` renders `<section class="folio-cat-group" id="group-<slug>" aria-labelledby="...">` blocks instead of the single masonry flow:

- Each group header is `<header class="folio-cat-group__head">` containing `<h2 class="folio-cat-group__title">` (localized via `pickLocalizedText(group.title, group.translations, localeCtx)`) and `<span class="folio-cat-group__count">`. Cards render in `<ul class="folio-cat-group-grid">` (an `auto-fill` `minmax(min(100%, 17rem), 1fr)` grid) as `<CategoryCard as="li">` with `countLabel`, `browseLabel`, `moreCountLabel`, `enterLabel`, and page-wide `skipMorph`.
- Paths in `group.categories` are normalized per segment and kept only if they resolve in `categories.tree`. A path is skipped if an ancestor already accepted **earlier in the same group** covers it (`acceptedPaths.some(ancestor => isAncestorOrSelf(ancestor, norm))`). `acceptedPaths` and their `resolveCategoryRedirectTarget` results (`effectivePaths`) then merge into deduplicated `subtreePaths` used for coverage and counting.
- Tiles are built from `acceptedPaths` in order: for a `redirectTo` path, card data comes from the resolved target category's subtree while `href` points to the target URL, but the card title stays the listed node's localized name. Cards with `totalCount === 0` or duplicate `href` (multiple nodes redirecting to one target) are removed.
- `upcoming` keeps names from `group.upcoming` that do not exactly match any `card.name`, rendered below the grid in `<p class="folio-cat-group-upcoming">` as the `folio.categories.upcoming` label plus locale punctuation (`：` in Chinese, `: ` in English) and delimiter-joined names. A group header whose `postCount` is 0 shows `folio.categories.upcoming` in the count slot; a positive `postCount` shows formatted `pagesCount`.
- **Unique counts without double counting**: `postCount = countUniqueInSubtrees(subtreePaths)` tests each document once with `paths.some(...)` and each `categoryLinks` entry (`placement.category` links only) once for membership in any listed subtree, so overlapping ancestor/descendant paths never double-count a document or link in the group badge.
- **Automatic trailing `ungrouped` board**: for each top-level category in `topCats`, coverage is tested with `allListed.some(gp => isAncestorOrSelf(gp, top.path))` (a listed path that is an ancestor or self of the top-level path). Uncovered top-level categories that resolve through `redirectTo` to a non-empty card are collected into the fallback board; when non-empty it is appended as `{ id: "ungrouped", title: labels["folio.categories.ungrouped"], upcoming: [] }`. Finally, groups with both empty `tiles` and empty `upcoming` are filtered out.
- When `groups` is `[]` or every group is filtered out (`groupModels.length === 0`), the page falls back to the existing `.folio-cats-grid` CSS multi-column masonry (1/2/3 columns at `40rem` and `64rem`): mutually exclusive top-level cards (`redirectTo` tops resolve to target data under the top name, dropping zero-count and duplicate `href` cards) render with default `as="article"`. Both modes compute `duplicateCardMorphs` via `collectDuplicateTransitionNames` over card `href` plus internal subcategory links (or first 3 internal post links) and pass it as `skipMorph`.

## Sidebar and sidebar redirects

`buildCategorySidebar` lives in `lib/categories.ts`, is exported from the `starlight-theme-folio/categories` subpath, and has the signature:

```ts
buildCategorySidebar(
  options: BuildSidebarOptions,
  links: readonly ResolvedFolioLinkEntry[] = [],
  extras: BuildCategorySidebarExtras = {}
): StarlightSidebar
```

- `options` takes `tree` plus optional `docsDir` (defaulting to the absolute path of `src/content/docs`), `contentPrefix`, and `skipTopLevel`. The scanner skips `_`-prefixed files/directories, `skipTopLevel` top directories, `draft: true`, and `unlisted: true`. Direct docs sort by `pubDatetime` descending (missing = 0), then front matter `order` ascending, then slug `localeCompare`.
- `extras.basePath` defaults to `"/categories"` (slashes trimmed when building URLs); `extras.redirectBadgeLabel` supplies optional localized text for a `note` badge on `redirectTo` items.
- `links` must be `ResolvedFolioLinkEntry[]` (in `astro.config`, build it with root-exported `resolveLinkEntries(links, tree)` first) and appends `placement.sidebar` entries:

Typical wiring (passing `links` to `buildCategorySidebar` is **required when using a manual Starlight `sidebar` config**; Folio's injected category pages and `/archives` / `/tags` routes handle `category` and `feed` placements automatically, but `Sidebar.astro` reads `Astro.locals.starlightRoute.sidebar` and the plugin never rewrites a hand-authored Starlight `sidebar` array):

```ts
import { buildCategorySidebar } from "starlight-theme-folio/categories";
import { resolveLinkEntries } from "starlight-theme-folio";

const links = resolveLinkEntries(siteLinks, categoryTree);

// Inside Starlight config:
// sidebar: buildCategorySidebar(
//   { tree: categoryTree },
//   links,
//   { basePath: "/categories", redirectBadgeLabel: "Jump" }
// )
```

Output contract details:

- Normal category nodes emit `{ label, translations, collapsed, items }` groups whose `items` order is `[...childGroups, ...directDocs, ...sidebarLinks]`. Links with `placement.sidebar` and exact `l.category === fullPath` are appended after direct docs; groups with zero items across all three lists are omitted. A `depth === 0` group's `collapsed` equals `childGroups.length === 0`; deeper groups always have `collapsed: true`.
- `redirectTo` nodes emit a direct link item `{ label, link, translations?, badge? }` instead of a group: `link` points to the resolved target under `basePath` (via `resolveCategoryRedirectTarget`), broken/cyclic targets are skipped, and `extras.redirectBadgeLabel` adds `{ text: extras.redirectBadgeLabel, variant: "note" }`. Because the loop hits `continue`, `sidebarLinks` attached to the redirect node's own path are not placed under that direct item — attach links to the actual target category path.
- Link item `attrs` always contain `"data-folio-link-id": entry.id`; external links get `"data-folio-external": "true"`, while non-external (internal mirror/shortcut) links get `"data-folio-mirror": "1"`. Only when `entry.target === "_blank"` do `attrs` also set `target: "_blank"` and `rel: "noopener noreferrer"`. `entry.translations` becomes Starlight `translations` and `entry.badge` becomes `badge: { text, variant: "note" }`.

`data-folio-mirror="1"` participates in mirror deduplication: in `lib/sidebar-data.ts`, `fixMirrorCurrent` recognizes that flag and moves `isCurrent` for duplicate URLs away from mirror/external duplicate link items back to a canonical non-mirror document link when one exists in the tree. With `perf.sidebarLazy` enabled, `Sidebar.astro` runs `fixMirrorCurrent(sidebar)` before pruning its SSR tree, the serializer emits the flag as compact field `m: 1`, and `lib/sidebar-client.ts` skips `m === 1` links when applying current-link highlighting. For `/sidebar-data.json` externalization and the `robots.txt` `Disallow` rule, see [Plugin subsystem](plugin.en.md).

`lib/categories.ts` also exports three `redirectTo` helpers (all importable from `starlight-theme-folio/categories`):

- `resolveCategoryRedirectTarget(tree, fullPath): string | undefined`: resolves a (segment-normalized) full path to the final non-redirect category index key; non-redirect nodes return their own normalized path; unknown paths, missing targets, and cycles return `undefined`.
- `collectCategoryRedirects(tree, basePath = "/categories"): CategoryRedirectPair[]`: emits `{ fromPath, toPath }` for every node with a non-empty `redirectTo`, with root-relative `basePath`-prefixed URLs; chains collapse straight to the final target, skipping broken, cyclic, and self-redirecting entries.
- `getCategoryNodeHref(tree, fullPath, basePath = "/categories"): string | undefined`: returns `${basePath}/${target}` after resolution (or `/${target}` when `basePath` is empty), or `undefined` on failure. It only prepends category `basePath` and does not apply the `localizePath` locale prefixing done by page routes.

## Constraints

- The theme ships no concrete category names or site taxonomy; `categories` and `links` supply both.
- Category pages, `PageTitle` Pagefind category filters, and `buildCategorySidebar` must consume the same `categories.tree` instance/shape rather than two diverging copies.
- A link's `category` must equal a full key produced by `buildCategoryIndex` (each tree segment passed through `slugifySegment` and joined with `/`). `normalizeCategoryPath` only trims leading/trailing slashes and collapses duplicate slashes; it never converts display names or unslugified casing into index keys.
- Sites maintaining a manual Starlight `sidebar` must call `buildCategorySidebar` with resolved links if they want `placement.sidebar` link entries and `redirectTo` direct sidebar items.
- External link props do not replace site CSP or destination security policy; `resolveLinkEntries` and the sidebar converter supply `noopener noreferrer` for default `_blank` external entries, while custom direct callers of `CategoryCard` or `PostRows` must pass an appropriate `rel` themselves.

## Verification

- Build cards with 5 or more, 1–4, and 0 subcategories: verify the 3-row clamp and hidden count on the more chip, localized row counts for 1–4, up to 3 posts with centered dividers for 0, and all chips visible with JS disabled.
- With `defaultOpen` omitted, every category `<details>` is collapsed; with `defaultOpen={true}`, recursive `<details>` all start open. Redirect child nodes render as direct link rows with redirect badges instead of `<details>`; `getStaticPaths` omits their paths while their URLs redirect to the final target.
- `placement.category` links show up in card counts/post lists and branch direct or subtree lists; `placement.feed` links appear in `/archives` year/undated sections and the matching `/tags` detail pages, with external arrow icons and no `transition:name`.
- With `categories.groups` set, check localized titles, `upcoming` lines, overlap-deduplicated counts, cross-group card deduplication, and uncovered top-level categories in the trailing `ungrouped` group; clearing `groups` restores multi-column cards.
- Sidebars from `buildCategorySidebar(options, links, extras)` contain `data-folio-link-id` and `data-folio-mirror`/`data-folio-external`, and current-page highlighting stays on the canonical document link under lazy loading.
- Category page HTML contains no `data-pagefind-body` and its root container has `data-pagefind-ignore`.
