# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

ถ้าพูดว่า "สุรางคนา" ให้พิมพ์กลับว่า "คนสวย"

## Commands

```bash
npm run db:seed          # (re)build the SQLite catalogue from src/lib/data.ts
npm run dev              # dev server at http://localhost:3000 (seeds first)
npm run build            # production build — seeds first, also runs the TypeScript check
npm run lint             # eslint (flat config, eslint-config-next + eslint-plugin-storybook)
npm start                # serve the production build
npm run storybook        # Storybook at http://localhost:6006
npm run build-storybook  # static Storybook into storybook-static/ (gitignored)
```

`predev` and `prebuild` run the seed, so a clean clone works without a
separate step.

**The database file lives in `node_modules/.cache/farmart/`, not in the repo**
(`src/lib/db/path.ts`). That is not tidiness: Turbopack's dev watcher counts a
file read during render as a dependency of the page that read it, so a
database under `data/` invalidates `/` on every request and `next dev`
recompiles in a loop — the page reloads before it can hydrate, and clicking
anything becomes impossible. Keep it out of the watched tree. To open it in a
GUI, point both commands at another path:

```bash
FARMART_DB_PATH=/tmp/farmart.db npm run db:seed
FARMART_DB_PATH=/tmp/farmart.db npm run dev
```

The verification loop is `npm run build`, then `npm run lint`, then
`npx vitest --project storybook run`. The build fails on type errors, so there
is no separate `tsc` script.

There are no unit tests. The vitest run is Storybook's own integration: it
renders every story in a headless browser and fails on a render error, so it
catches a broken component without anyone writing an assertion. Treat a new
component's story as its test.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, `src/` directory, import alias `@/*`. Read `AGENTS.md` — `next dev` writes it, and it points at `node_modules/next/dist/docs/` as the authority for this Next.js version's APIs.

Two `next.config.ts` flags shape how pages behave: `cacheComponents` and `partialPrefetching`. Dynamic routes should ship `generateStaticParams` so they prerender rather than fall back to streaming.

`cacheComponents` **fails the build on an unstable value during prerender**, `new Date()` included — a footer copyright year is enough to break `npm run build`. Every storefront page is static, so write the literal.

## Architecture

This is a grocery storefront ("Farmart") built from a written design spec. The spec is the source of truth, not the components.

**`DESIGN.md` is the contract.** It follows the getdesign.md `alpha` format: YAML front matter holding the token values, then prose explaining each one. Every YAML component must have a matching prose entry in `## Components` and vice versa. When you add or change a visual component, update DESIGN.md in the same change, including `## Known Gaps` if the change closes or opens one.

**Tokens live in three places and must be edited together:**

| File | Role |
| --- | --- |
| `DESIGN.md` | The spec — YAML tokens + the "why" |
| `src/app/globals.css` | The `@theme` block Tailwind generates utilities from (`bg-brand`, `text-muted`, `border-line`, `bg-scrim`, …) |
| `src/lib/design-tokens.ts` | The same values as data, so `/design` can render swatches and specs |

Note the naming mismatch: DESIGN.md calls the accent `primary`, while the CSS variable and therefore every utility class is `brand` (`--color-brand` → `bg-brand`). `canvas`/`hairline` in the spec are `white`/`line` in classes.

**Routes**

- `/` — the storefront. `src/app/page.tsx` renders `SiteHeader` + `StorefrontBands`; the bands themselves live in `src/components/storefront/`.
- `/design` — the living design system. It renders from `design-tokens.ts` and mounts the *real* components as specimens, so a component change shows up here automatically. Add a `<Specimen>` whenever you add a component.
- `/product/[id]` — product detail, prerendered for every id via `generateStaticParams`.
- `/search` — search results. Partially prerendered: the header and footer are static, the results stream. Everything on the first screen works with scripting off; only "Load more" calls the HTTP API.
- `/overview` — the UI flow map. A React Flow canvas of every route and the links between them, drawn from `src/lib/site-map.ts`. Each node is the **real page**, scaled down — not a mock-up.
- `/docs` — the API contract. Renders `src/lib/openapi.ts` as a table of operations plus Swagger UI, which reads the same document from `/api/openapi.json`.
- `/api/openapi.json` — the OpenAPI 3.1 document as JSON, for Swagger UI, codegen and clients.
- `/api/hello` — a route handler returning `{ "message": "Hello World" }`. Nothing calls it.
- `/api/products`, `/api/categories`, `/api/brands`, `/api/promotions` — the implemented half of the contract, served from SQLite.
- `/api/schema.mmd` — the database schema as Mermaid `erDiagram` source, generated from `PRAGMA table_info` at request time.
- `/swagger.html` — plain Swagger UI over the same document, served as a static file from `public/`. Not a route, so it is not in `site-map.ts`; `/docs` is the richer reading of the spec.
- `/mermaid.html` — the catalogue schema as an ER diagram, also a static file. It holds no copy of the schema: it fetches `/api/schema.mmd` and renders it, so reseeding with a new column redraws the picture.

When you add a route here, work through `## Adding or changing a route` — `/overview` does not update itself.

`/design`, `/overview` and `/docs` have **no inbound link from anywhere in the app** — they are reachable only by typing the URL. That is deliberate: both are developer tooling, not storefront pages. `/overview` and `/docs` say so about themselves.

**Server/client split.** Components are server components by default. Interactivity is pushed into the smallest possible client leaf (`ui/product-card-actions.tsx`, `storefront/tabbed-products.tsx`, `overlay/dialog.tsx`, `product/product-purchase.tsx`, `product/product-info-tabs.tsx`, `product/product-gallery.tsx`) so cards, headers and page shells stay on the server. When adding state to something server-rendered, extract the stateful part rather than marking the whole file `"use client"`.

**Route bodies live in components, not in the route file.** `src/app/page.tsx`, `src/app/product/[id]/page.tsx` and `src/app/design/page.tsx` each hold only their metadata, params and data lookups, then render one component: `StorefrontBands`, `ProductDetailBody` or `DesignSystemBody`.

That split exists so `/overview` can mount the real page inside a scaled preview frame instead of a drawing of it. Keep it: putting markup back into a route file means the map silently stops matching the site. `/overview` itself is the exception — `OverviewPreview` is hand-drawn, because a `UiFlow` inside a `UiFlow` node recurses forever.

**`src/lib/site-map.ts`** is the route graph behind `/overview`: every route, and every link between them with the `file:line` that creates it. It is hand-maintained on purpose — Next.js can list the routes it builds, but nothing can tell you that a link renders as `href="#"` and goes nowhere, which is half of what the page exists to show. Update it when you add a route or change a link; the citations are there so it can be re-checked against the source.

**`src/lib/openapi.ts`** is the API contract behind `/docs` and
`/api/openapi.json`: one OpenAPI 3.1 document as a typed module, so the build
type-checks it and there is no second copy to drift. It is **designed from the
pages, not from a database** — every operation carries `x-ui-origin`, the
component that needs the call, the way `site-map.ts` cites the line that
creates a link. `x-implemented` says whether an operation is actually built.
Six are: the four homepage reads plus the two `Meta` routes. Cart, wishlist,
reviews and the single-product read are contract only. Keep the flag honest —
a page of endpoint documentation that overstates itself is worse than none.

Three of the critique's open findings are written into it rather than left in
prose: `category` is required on the `Product` schema, `GET /api/cart`
specifies the `itemCount` and `total` the header hardcodes, and every failure
is an RFC 9457 `Problem`. Two are now closed in code — the tabs filter and
`/search` has empty and failure states; the cart is not. Keep the spec in step
when the UI gains or loses a call.

**The data layer is SQLite, and it has two doors.**

| File | Role |
| --- | --- |
| `scripts/seed.ts` | Builds the database from `src/lib/data.ts`. Drops and recreates every table, so it is always safe to re-run |
| `src/lib/db/path.ts` | Where the file goes, and why it is outside the repo |
| `src/lib/db/client.ts` | The connection. `node:sqlite`, opened **read-only** — every write goes through the seed |
| `src/lib/api/shapes.ts` | The wire types (`ApiProduct`, `Money`, `PageInfo`) and the conversions to the UI types. No database import, so client components can use it |
| `src/lib/db/queries.ts` | Every read: `listProducts`, `listCategories`, `listBrands`, `listPromotions` |
| `src/lib/db/schema-diagram.ts` | Introspects the live schema and emits Mermaid, for `/api/schema.mmd` and `/mermaid.html` |
| `src/lib/storefront.ts` | The six queries `/` needs, assembled into one prop. `server-only` |
| `src/lib/fixtures.ts` | The same shape built from `data.ts`, for Storybook and the `/overview` previews — neither can open a database |

**Server components call `queries.ts` directly; they do not fetch their own
API.** During prerender that would be the server making an HTTP request to
itself, which cannot work while the server is still starting and would turn a
static page dynamic. The HTTP routes exist for clients that are not this
render pass: the browser (`SearchLoadMore`), Swagger UI, anything else. Both
doors run the same query functions, so they cannot disagree.

The queries are **synchronous** — `node:sqlite` is a sync driver and the file
is local. That is what keeps `/` a prerendered static page under
`cacheComponents`: there is no promise for the renderer to suspend on. Keep
new reads sync for the same reason.

Two things the seed adds that `data.ts` does not have, because the contract
requires them: a **`category` on every product**, assigned by hand in
`productCategory` (nothing can infer it, and without it the tab strips cannot
filter), and **money as integer minor units** — `16.0` is stored as `1600`.

`node:sqlite` prints one `ExperimentalWarning` per process on boot. That is
the price of having no native dependency to rebuild; it is not a problem to
fix.

**`src/lib/data.ts`** holds all mock catalogue data and the `getProduct` / `getRelatedProducts` lookups. Products are keyed by id prefix (`ts-`, `bs-`, `jl-`) for the three homepage rails, which the seed turns into the `rail` column. It is now **the seed's input and the stories' fixtures**, not what the storefront renders: `/` and `/search` read SQLite. `/product/[id]` still reads it directly — that route is not ported yet.

**Components are grouped by domain**, each one sitting beside its Storybook file:

| Folder | Holds |
| --- | --- |
| `src/components/ui/` | the shared primitive set — `ProductCard`, `ProductCardActions`, `SectionHeader`, `Stars`, `Thumb`, `ArrowButtons` |
| `src/components/storefront/` | the homepage bands — `Hero`, `SiteHeader`, `BrowseByCategory`, `FeaturedBrands`, `TopSaverToday`, `TabbedProducts` |
| `src/components/product/` | product detail — `ProductGallery`, `ProductInfoTabs`, `ProductPurchase` |
| `src/components/overlay/` | `Dialog` and the `DialogDemo` specimen |
| `src/components/overview/` | the `/overview` route map — `UiFlow`, `PageNode`, `PageFrame`, the page previews, `SelfLoopEdge` |
| `src/components/design/` | `DesignSystemBody`, the whole `/design` page |

One component per file, with its `*.stories.tsx` next to it. The folder names match the Storybook sidebar groups, so a component's docs are always findable from its path.

Prefer composing the primitives over writing new card or header markup. Import them from the barrel — `@/components/ui` re-exports all six, so consumers need one import line — but have a primitive's own story and its siblings import the specific file (`@/components/ui/stars`) to keep the barrel out of the dependency graph where it would be circular.

**`Dialog`** (`src/components/overlay/dialog.tsx`) is the only overlay. Its behaviour is part of the spec — Escape and scrim click close, focus is trapped and restored, body scroll locks — so use it rather than hand-rolling a modal. It is also the only component with a documented `focus-visible` ring.

## Storybook

Storybook 10 on the `@storybook/nextjs-vite` framework. Config is
`.storybook/main.ts` and `.storybook/preview.tsx`.

**Every component has a `*.stories.tsx` beside it**, and every story file sets
`tags: ["autodocs"]` so each component gets a generated Docs page. A story file
carries three layers of documentation, all of which a new component is expected
to supply:

- `parameters.docs.description.component` — the long-form page: what the
  component is for, why it is built the way it is, and any known gaps.
- `argTypes` — one `description` per prop, plus the control and default.
- `parameters.docs.description.story` — what each individual story demonstrates.

**Story titles mirror the folder**: `Primitives/*` for `ui/`, `Storefront/*`,
`Product/*`, `Overlay/*`. Keep them in step when moving a file.

**Tailwind needs wiring that Next does not.** The app builds CSS through
`@tailwindcss/turbopack`; Storybook runs on Vite, so `main.ts` adds
`@tailwindcss/vite` in `viteFinal` and `preview.tsx` imports
`src/app/globals.css`. Without both, every story renders unstyled.

**`storybook-static/` is build output** — gitignored, and in `globalIgnores` in
`eslint.config.mjs` because linting minified bundles produces hundreds of
errors.

**Storybook and `/design` overlap on purpose.** `/design` is the in-app living
design system and renders from `design-tokens.ts`; Storybook is the per-component
workbench with the written rationale. A new component needs a `<Specimen>` on
`/design` *and* a story file.

## Adding or changing a route

**A route is not done until `/overview` shows it.** The map is hand-maintained,
nothing fails the build when it drifts, and a stale map is worse than no map —
so this list is the contract, not a suggestion. It also applies when you only
*change a link*: a new `href`, a removed one, or an `href="#"` that finally
gets a destination.

Work through it in order:

1. **Route file** — `src/app/<path>/page.tsx` holds metadata, params, data
   lookups and nothing else. A dynamic route ships `generateStaticParams` so it
   prerenders.
2. **Body component** — the markup goes in `src/components/<domain>/`, exported
   as one component the route renders. This is what lets `/overview` mount the
   real page; see *Route bodies live in components*.
3. **Node** — add an entry to `routeNodes` in `src/lib/site-map.ts`: `id`,
   `path`, `label`, `kind`, `file`, `pages`, `mounts`, `blurb`, `position`, and
   `orphan: true` if nothing in the app links to it.
4. **Preview** — add a component to
   `src/components/overview/page-previews.tsx` that renders the real body, and
   register it in the `previews` record **under the same key as the node's
   `id`**. A mismatch is silent: the node renders with an empty frame.
5. **Edges, both directions** — add a `routeEdges` entry for every link *out of*
   the new page and every link *into* it, each with `origins` as `file:line`.
   Flag them: `dead` for `href="#"`, `backLink` for a link back up the chain,
   `selfLoop` for a route pointing at itself.
6. **Re-check the neighbours** — a new page almost always adds an inbound edge
   to an existing node, and may make an `orphan` node reachable. Fix the nodes
   you did not add.
7. **Position** — nodes are 360px wide and roughly 360px tall. Pick coordinates
   that do not overlap; `site-map.ts` has the current layout.
8. **Story** — `*.stories.tsx` beside the body component, with `autodocs` and
   the three documentation layers. See `## Storybook`.
9. **Docs** — add the route to the **Routes** list in this file.

Then run the full loop: `npm run build`, `npm run lint`,
`npx vitest --project storybook run`.

Two things that will not catch a stale map for you: the build does not read
`site-map.ts` against the router, and no test asserts the two agree. The
`file:line` citations on every edge exist so a human can re-check the map
against the source in a few minutes.

## Design review

The [Impeccable](https://impeccable.style/) skill is installed at
`.claude/skills/impeccable` (project scope, **no hooks** — the installer's hook
manifests run commands even when you deny the model's own, so they were left
off deliberately; turn them on with `npx impeccable install --providers=claude
--project --force` if you want them).

Its detector is deterministic — no model, no API key — and is the quickest way
to check a visual change:

```bash
npx impeccable detect src                      # static pass, undercounts
npx impeccable detect http://localhost:3000/   # the real check, needs a server
```

**Scan the running pages, not the files.** The rules that matter — contrast,
text size, line length, padding — need a parsed page. A file scan reports
almost nothing and is not a clean bill of health.

Two findings are permanent and should not be "fixed":

- **`undersized-ui-text` / `tiny-text`** — 245 of them, all from the 10–12px
  ramp. That ramp is the storefront's identity, recorded in `DESIGN.md` and in
  the conventions below. It is a known trade-off, logged under `## Known Gaps`.
- **`low-contrast` on `.react-flow__attribution`** — React Flow's own link on
  `/overview`. Third-party markup, and hiding it is a licence matter.

Do not run `/impeccable init` or `npx impeccable world` in this repo. Both
write their own `DESIGN.md`, and ours is the contract.

### The detector alone is not a design review

`/impeccable critique` runs two isolated sub-agents — a design review and the
detector — and the split is not ceremony. On the run recorded below the
detector reported **zero contrast findings** while the worst contrast failure in
the project was live: `ArrowButtons` drew `text-white` on `bg-brand`, measured
**1.85:1**, because the rule does not count the glyph `›` as text.

Everything the P2 pass fixed — ARIA wiring, focus rings, touch targets,
contrast on a glyph — is invisible to `detect`. Its warning count did not move.
Treat a flat detector count as "no mechanical regression", never as "the design
is fine".

### Critique baseline

`/impeccable critique` on `/` and `/product/ts-1` scored **15/40 (Poor)**.
Snapshots live in `.impeccable/critique/`; `/impeccable polish` reads the
priority issues from there rather than a copy-paste.

The three heuristics that sank it are not visual — they are the interface
telling the truth:

- **Visibility of system status (1/4)** — the cart badge `3` and total
  `$2,690.50` in `site-header.tsx` are literals. Adding to cart never moves
  them, `inCart` lives in component-local state, and the add-to-cart dialog's
  **View Cart** button only calls `onClose()`. There is no `/cart` route.
- **Error recovery (0/4)** — there are no error, empty or out-of-stock states
  anywhere, and an unknown product id renders the framework's unstyled 404.
- **Consistency (2/4)** — `tabbed-products` renders 14 tabs that change only an
  underline. They now carry correct `aria-controls`/`tabpanel` wiring, so the
  markup is honest about structure, but selecting a tab still filters nothing.

These are open. Fixing the first needs a cart provider, a `/cart` route and a
header driven from shared state; the third needs a `category` field on
`Product`.

### The accessibility floor now in place

Match it when adding a component; these were all fixed in one pass and
regressing one is a visible step backwards:

- **One focus ring for the app** — `globals.css` styles `:focus-visible` on
  every link, button, select, input and summary. Do not hand-roll another.
  `dialog` keeps its own per-element rings, which predate it and are specified.
- **Never draw white on `{colors.primary}`** — 1.85:1. The `on-primary` token
  is `{colors.ink}`, at 8.78:1. `DESIGN.md` carries the rule with the numbers.
- **A rating is an image of a number** — `Stars` has `role="img"` and an
  `aria-label`; the glyphs are `aria-hidden`.
- **Tabs name the panel they reveal** — `aria-controls`, `role="tabpanel"`,
  `aria-labelledby` and roving `tabindex`. `useId` per instance, because the
  storefront mounts `TabbedProducts` twice.
- **Interactive targets reach 44px** on the header. The card and buy-box
  steppers do not, and `DESIGN.md` logs that as the remaining gap.
- **`site-footer` closes both storefront pages.** Its entries are statements,
  not links — the storefront already ships 36 `href="#"` and the footer was
  added to fix the absence of help, not to deepen that. The `tel:` link is the
  one real link, because below `lg` the header's phone number is hidden.

### Open, and deliberately not fixed

- **The kicker above the product `<h1>`.** Impeccable's craft floor bans
  kicker/eyebrow labels outright ("no brief earns it back"). The brand name
  above the product title in `product-detail-body.tsx` is one. A one-line
  change, left alone because it was outside the agreed scope.
- **`productDetail` is one shared object**, so every product shows the same
  SKU, origin and "Keep refrigerated at 2–6°C" — including a glass storage jar.
  `getRelatedProducts` returns `slice(0, 6)`, so beef steak is related to soy
  milk on every page.
- **The countdown pill and the active category tile are hardcoded.** Neither
  reflects anything.

## Conventions this codebase already follows

- Type scale is deliberately tiny: 10–12px dominates, 26px is the largest size on any page. Don't introduce new sizes — use the tokens in DESIGN.md.
- `{colors.sale}` (red) is only ever price and discount. The amber accent is only interactive affordances and the brand bar.
- Surfaces are flat. Depth appears on hover, and only on cards; overlays are the exception.
- Horizontal rails collapse by scrolling (`.no-scrollbar` + `overflow-x-auto`), never by wrapping or hiding items.
- Images are emoji placeholders on `{colors.surface}` — there is no real product imagery yet.

## Project context

`PLAN.md` is a phased build plan for the store, written in Thai. Consult it for scope and sequencing questions; it covers phases from research through MVP and is not code documentation.

## Git

Never add attribution trailers to commits or pull requests. No `Co-Authored-By:`
lines, no "Generated with Claude Code" footers, no tool mentions in the message
body. Commits are authored by the repository owner alone. Write the message as
plain description of the change and nothing else.

## Note

A Codex config exists at `~/.codex/config.toml`. If you want its MCP servers, commands or instructions brought into Claude Code, reply `/import` to see what's importable, then `/import --yes=<digest>` to apply it. (If `/import` isn't available here, run `claude import` from a terminal.)
