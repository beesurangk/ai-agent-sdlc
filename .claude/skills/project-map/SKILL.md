---
name: project-map
description: The current shape of the Farmart codebase — every route, module and component group, the counts that tests and docs assert against, and the invariants that break silently. Use when answering "where does X live", "what already exists", "what will this change break", or before adding a route, a component, an API operation or a table. Kept in step with the source by a re-derivation loop; every number here has the command that produced it.
---

# Project map

Farmart, a grocery storefront built from a written design spec. This file is the
**inventory**: what exists, where, and how many. `CLAUDE.md` is the **contract**:
why things are the way they are and what you must not break. Read this to find
your way around; read `CLAUDE.md` before changing anything.

**Last verified:** 2026-12-05 against `1f3bda6` — the commit `git rev-parse
--short HEAD` reports, so the loop has something it can compare against
without reaching for the remote.

Every count below carries the command that produced it. When a number here is
wrong, re-run its command and correct the number — do not delete the row, and
do not soften it into "several". A count that cannot be checked is worth
nothing.

## Verified counts

| Fact | Value | Command |
| --- | --- | --- |
| App routes (`page.tsx` + `route.ts`) | 13 | `find src/app -name page.tsx -o -name route.ts \| wc -l` |
| Static pages in `public/` | 4 | `ls public/*.html \| wc -l` |
| OpenAPI operations | 19 | see **Re-deriving** below |
| …of which implemented | 7 | same command |
| Nodes on `/overview` | 9 | same |
| Edges on `/overview` | 15 | same |
| Orphan routes (nothing links to them) | 4 | same |
| Products in the catalogue | 16 | `sqlite3` or the e2e fixture |
| Vitest test files | 8 unit/integration, 23 stories | `find tests src -name '*.test.ts' \| wc -l` |
| Playwright spec files | 5 | `find e2e -name '*.spec.ts' \| wc -l` |
| Vitest tests passing | 143 | `npm test` |
| Playwright tests passing | 100 (2 engines) | `npx playwright test` |

## Where everything lives

### Routes

| Path | File | Rendering |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | static |
| `/product/[id]` | `src/app/product/[id]/page.tsx` | prerendered per id via `generateStaticParams` |
| `/search` | `src/app/search/page.tsx` | partial prerender — shell static, results stream |
| `/design` | `src/app/design/page.tsx` | static, orphan |
| `/overview` | `src/app/overview/page.tsx` | static, orphan |
| `/docs` | `src/app/docs/page.tsx` | static, orphan |
| `/api/products` | `src/app/api/products/route.ts` | dynamic, reads SQLite |
| `/api/categories` | `src/app/api/categories/route.ts` | dynamic, reads SQLite |
| `/api/brands` | `src/app/api/brands/route.ts` | dynamic, reads SQLite |
| `/api/promotions` | `src/app/api/promotions/route.ts` | dynamic, reads SQLite |
| `/api/schema.mmd` | `src/app/api/schema.mmd/route.ts` | dynamic, introspects the live schema |
| `/api/openapi.json` | `src/app/api/openapi.json/route.ts` | serves the typed contract |
| `/api/hello` | `src/app/api/hello/route.ts` | nothing calls it, orphan |

Plus four static files served from `public/`: `swagger.html`, `mermaid.html`,
`test-report.html`, `testing-report.html`. None is a route, so none appears on
`/overview`.

**A route file holds metadata, params and data lookups only.** The markup lives
in a body component under `src/components/<domain>/`, which is what lets
`/overview` mount the real page inside a scaled frame instead of a drawing of
it.

### Components, by domain

| Folder | `.tsx` files | Holds |
| --- | --- | --- |
| `src/components/ui/` | 12 | the shared primitives — `ProductCard`, `ProductCardActions`, `SectionHeader`, `Stars`, `Thumb`, `ArrowButtons`, and their stories |
| `src/components/storefront/` | 15 | the homepage bands — `Hero`, `SiteHeader`, `SiteFooter`, `BrowseByCategory`, `FeaturedBrands`, `TopSaverToday`, `TabbedProducts`, `StorefrontBands` |
| `src/components/product/` | 7 | `ProductDetailBody`, `ProductGallery`, `ProductInfoTabs`, `ProductPurchase` |
| `src/components/overview/` | 7 | `UiFlow`, `PageNode`, `PageFrame`, `SelfLoopEdge`, the page previews |
| `src/components/overlay/` | 4 | `Dialog` and its demo — the only overlay in the project |
| `src/components/docs/` | 4 | `ApiDocsBody`, `SwaggerExplorer` |
| `src/components/search/` | 3 | `SearchBody`, `SearchLoadMore` |
| `src/components/design/` | 1 | `DesignSystemBody`, the whole `/design` page |

Server components by default. Interactivity is pushed into the smallest client
leaf: `ui/product-card-actions`, `storefront/tabbed-products`,
`overlay/dialog`, `product/product-purchase`, `product/product-info-tabs`,
`product/product-gallery`, `docs/swagger-explorer`, `search/search-load-more`.

### Library

| File | Role |
| --- | --- |
| `src/lib/data.ts` | all mock catalogue data; the seed's input and Storybook's fixtures. `/product/[id]` still reads it directly |
| `src/lib/openapi.ts` | the API contract as one typed module, with `x-ui-origin` and `x-implemented` per operation |
| `src/lib/site-map.ts` | the route graph behind `/overview`, hand-maintained, every edge citing a `file:line` |
| `src/lib/design-tokens.ts` | the token values as data, for `/design` |
| `src/lib/storefront.ts` | the six queries `/` needs, assembled into one prop. `server-only` |
| `src/lib/fixtures.ts` | the same shape built from `data.ts`, for Storybook and `/overview` |
| `src/lib/slug.ts` | the one slug function; has a unit test beside it |
| `src/lib/api/shapes.ts` | wire types and conversions. No database import, so client components can use it |
| `src/lib/api/problem.ts` | RFC 9457 problem documents |
| `src/lib/db/path.ts` | where the database file goes, and why it is outside the repo |
| `src/lib/db/client.ts` | the connection, opened **read-only** |
| `src/lib/db/queries.ts` | every read: `listProducts`, `listCategories`, `listBrands`, `listPromotions` |
| `src/lib/db/schema-diagram.ts` | introspects the live schema and emits Mermaid |

### Scripts, run and never imported

| Script | Command | Writes |
| --- | --- | --- |
| `scripts/seed.ts` | `npm run db:seed` | the catalogue database |
| `scripts/test-report.ts` | after Vitest in `npm run test:report` | `public/test-report.json` |
| `scripts/export-test-report-pdf.ts` | `npm run test:report:pdf` | `reports/farmart-testing-report.pdf` |

### Tests, three layers

| Layer | Where | What only it can catch |
| --- | --- | --- |
| `backend` (Vitest) | `tests/**`, `src/**/*.test.ts` | route handlers against a real seeded database, with a real `Request` |
| `storybook` (Vitest) | `src/**/*.stories.tsx` | a component that throws while rendering |
| Playwright | `e2e/**/*.spec.ts` | hydration, filtering in the browser, focus traps, paging over HTTP, behaviour with scripting off |

The two runners are kept apart by extension: `*.spec.ts` is Playwright's,
`*.test.ts` is Vitest's. Playwright runs on `chromium` and `webkit`; Firefox is
commented out in `playwright.config.ts` because Playwright 1.65.1's build of it
cannot start on macOS 27.

## What breaks silently

Nothing in the build or the test suite catches these. They are the reason this
file exists.

1. **`/overview` drifts from the router.** `src/lib/site-map.ts` is
   hand-maintained; nothing compares it against the routes Next builds, and
   nothing notices an `href="#"` that gained a destination. Work through
   `## Adding or changing a route` in `CLAUDE.md` — all ten steps.
2. **A preview key that does not match a node id.** `previews` in
   `src/components/overview/page-previews.tsx` is keyed by node `id`. A
   mismatch renders an empty frame and fails nothing.
3. **Tokens edited in one place of three.** `DESIGN.md`, `src/app/globals.css`
   and `src/lib/design-tokens.ts` carry the same values, and the names differ
   between them: the spec's `primary` is the CSS `brand`, `canvas` is `white`,
   `hairline` is `line`.
4. **A DESIGN.md component without a prose entry, or the reverse.** Every YAML
   component must have one in `## Components`.
5. **A new route that reads the database but is not in
   `outputFileTracingIncludes`.** `next.config.ts` names the database file per
   route, because `src/lib/db/path.ts` keeps the path a relative string that the
   tracer cannot see. A route left out deploys and then throws
   `Could not open the catalogue database` on its first request.
6. **A count in this file going stale.** Each row above carries its command.

The one claim that *is* guarded: `tests/api/meta.test.ts` fails when
`x-implemented` and the route files disagree, in either direction.

## Known gaps, deliberately open

- **No cart.** The header's badge `3` and total `$2,690.50` are literals,
  `inCart` is component-local state, and the dialog's **View Cart** only calls
  `onClose()`. The five cart operations are specified in `src/lib/openapi.ts`
  and `x-implemented: false`; `GET /api/cart` answers 404, and an e2e test
  holds it to that.
- **`/search` shows no results with scripting off.** The results stream into a
  Suspense boundary hidden, and the script that reveals them never runs.
- **`productDetail` is one shared object**, so every product shows the same SKU,
  origin and "Keep refrigerated at 2–6°C" — a glass storage jar included.
  `getRelatedProducts` returns `slice(0, 6)`.
- **The countdown pill and the active category tile are hardcoded.**
- **Card and buy-box steppers are under 44px.** The header's targets are not.

## Staying in step

The **baseline** is the commit on the `Last verified` line above. Everything
below it describes the tree at that commit plus whatever is uncommitted now.

A check starts with the diff, not with the counts. Most ticks have nothing to
do, and counting eight directories to discover that is waste:

```bash
BASE=$(grep -m1 -o '`[0-9a-f]\{7,\}`' .claude/skills/project-map/SKILL.md | tr -d '`')
git diff --name-only "$BASE" HEAD   # committed since the baseline
git status --short                   # uncommitted right now
```

Both empty, and only this file or `.gitignore` listed — nothing to do. Say so
and stop.

Otherwise read the changed paths and go to the sections they touch:

| A path matching | Re-check |
| --- | --- |
| `src/app/**/page.tsx`, `src/app/**/route.ts` | the route count and the **Routes** table; then `src/lib/site-map.ts` and `src/components/overview/page-previews.tsx`, which do not update themselves |
| `src/components/*/` | that folder's `.tsx` count and its row under **Components** |
| `src/lib/**` | the **Library** table |
| `scripts/**` | the **Scripts** table |
| `src/lib/openapi.ts` | the operation counts |
| `src/lib/site-map.ts` | nodes, edges and the orphan list |
| `src/lib/data.ts`, `scripts/seed.ts` | the product count, and every test that asserts the catalogue's size |
| `tests/**`, `e2e/**`, `**/*.stories.tsx` | the test-file counts, and the passing totals if a suite was run |
| `next.config.ts`, `playwright.config.ts`, `package.json` | **The commands that matter**, and item 5 under **What breaks silently** |
| `CLAUDE.md`, `DESIGN.md` | **Known gaps** and **What breaks silently** — a gap closed in prose is a gap closed here |

A diff that only moves a file still changes this document: the inventory is
about where things are.

When anything is corrected, move the `Last verified` line to today's date and
the current `git rev-parse --short HEAD`. That advances the baseline, so the
next check starts from a clean diff rather than re-reading the same changes.

The counts in a diff-driven check come from the same commands as a full one.

## Re-deriving the counts

```bash
# routes, static pages, spec and test files
find src/app -name "page.tsx" -o -name "route.ts" | wc -l
ls public/*.html | wc -l
find tests src -name "*.test.ts" | wc -l
find src -name "*.stories.tsx" | wc -l
find e2e -name "*.spec.ts" | wc -l

# contract operations, and how many are built
node --input-type=module -e "
const {openApiDocument} = await import('./src/lib/openapi.ts');
const ops = Object.values(openApiDocument.paths).flatMap(Object.values);
console.log('total', ops.length, 'implemented', ops.filter(o => o['x-implemented']).length);
"

# the route graph behind /overview
node --input-type=module -e "
const m = await import('./src/lib/site-map.ts');
console.log('nodes', m.routeNodes.length, 'edges', m.routeEdges.length);
console.log('orphans', m.routeNodes.filter(n => n.orphan).map(n => n.path).join(', '));
"

# components per domain
for d in src/components/*/; do printf '%s %s\n' "$d" "$(ls $d | grep -c '\.tsx$')"; done

# the suites
npm test
npx playwright test
```

## The commands that matter

```bash
npm run db:seed          # (re)build the catalogue from src/lib/data.ts
npm run dev              # seeds first, then http://localhost:3000
npm run build            # seeds first, and fails on a type error
npm run lint             # eslint
npm test                 # vitest, both projects
npm run test:e2e         # playwright — builds and starts a real server
npm run storybook        # http://localhost:6006
```

The verification loop before any commit is `npm run build`, `npm run lint`,
`npm test`. Run `npm run test:e2e` as well before shipping anything that
changes a page, a route or a client component.

## Related

- `CLAUDE.md` — the contract, and the ten-step checklist for adding a route
- `DESIGN.md` — the design spec, in the getdesign.md `alpha` format
- `.claude/skills/onboard/` — clone to running app, and the symptom-to-cause table
- `PLAN.md` — the phased build plan, in Thai
