# Multi-level categories

> Status: finalized. The theme provides category pages and sidebar grouping; the category data belongs to the site.

English | [中文](categories.md)

## Data shape

The site owns a tree of at most three levels; `path` matches the content directory:

```ts
export type CategoryNode = {
  name?: string;
  path: string;
  children?: CategoryNode[];
};
```

## Routes

| URL | Contents |
| --- | --- |
| `/categories` | Top-level category cards |
| `/categories/{l1}` | Collapsible subcategory blocks plus direct articles |
| `/categories/{l1}/{l2}` | Same, one level deeper |
| `/categories/{l1}/{l2}/{l3}` | Leaf category article list |

## Generation rules

- Article membership comes from **longest-prefix matching** over the document id's directory segments; front matter is irrelevant.
- Every category page renders subcategories first and puts direct articles in an "other articles" block.
- Leaf categories list articles directly: date plus title.
- Category pages stay out of the search index (`pagefind: false`) and add no duplicate entry beyond the sitemap.

## Sidebar

- Groups come from the same tree and are collapsible; entries sort by `pubDatetime` descending, with missing values treated as 0 and pushed last.
- Skip `_`-prefixed files, `draft: true`, and empty categories.
- Group and entry labels go through `t()` or the site's `translations`; the theme never hardcodes Chinese.

## Constraints

- The theme ships no concrete category names or site routes; the `categories` option receives the tree exported by the site.
- Category pages and the sidebar must consume the same tree; never keep two copies.
- Legacy redirects belong to the site; the theme generates no redirect table.

## Acceptance

- Build one page per level; breadcrumbs and highlighting are correct.
- An article appears under exactly one category.
- Category page HTML contains no `data-pagefind-body`.
