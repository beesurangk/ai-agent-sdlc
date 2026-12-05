# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.


## Commands

```bash
npm run db:seed          # (re)build the SQLite catalogue from src/lib/data.ts
npm run dev              # dev server at http://localhost:3000 (seeds first)
npm run build            # production build — seeds first, also runs the TypeScript check
npm run lint             # eslint (flat config, eslint-config-next + eslint-plugin-storybook)
npm test                 # vitest, both projects: backend + storybook
npm run test:report      # same run, plus coverage, written out for the report pages
npm run test:report:pdf  # print /testing-report.html to reports/*.pdf (needs a server)
npm run test:e2e         # Playwright, end to end — builds and starts a real server
npm run test:e2e:ui      # the same suite in Playwright's UI mode
npm run test:e2e:report  # open the HTML report of the last e2e run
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
`npm test`. The build fails on type errors, so there is no separate `tsc`
script. `npm run test:e2e` is deliberately outside that loop — it builds and
starts a server, so it costs a minute rather than seconds. Run it before
shipping anything that changes a page, a route or a client component.

**Vitest runs two projects** (`vitest.config.ts`), and they test different
things in different ways:

- **`storybook`** — a browser project that renders every story headlessly and
  fails on a render error, so a broken component is caught without anyone
  writing an assertion. Treat a new component's story as its test; there are
  no assertions on markup.
- **`backend`** — a Node project over `tests/**` and `src/**/*.test.ts`. Unit
  tests for the pure modules (`slug`, `api/shapes`, `api/problem`) sit beside
  the code; integration tests live in `tests/` and call the **real route
  handlers with a real `Request` against a real seeded SQLite file**. Nothing
  is mocked — the queries are SQL, and a mocked database only proves the mock
  agrees with itself.

`tests/seed-test-db.ts` is the global setup: it shells out to the real
`scripts/seed.ts`, writing `test-catalogue.db` beside the dev database, so
the schema under test is the schema that ships and a test run never disturbs
`npm run dev`. Two aliases make it work — `@/*`, which the Storybook project
gets from the Next plugin, and `server-only`, which throws unless resolved
under the `react-server` condition (`tests/server-only-stub.ts` explains it).

Run one project with `npx vitest --project backend run` or
`--project storybook`.

**Playwright is the third layer, and it covers what the other two cannot
reach.** `playwright.config.ts` and `e2e/` hold it. The two Vitest projects
never load a page: `backend` calls route handlers with a constructed
`Request`, and `storybook` renders one component at a time. Everything
between them — hydration, the tab strip filtering in the browser, the
dialog's focus trap and scroll lock, "Load more" paging through the HTTP API,
and what a page does with scripting off — had no test at all.

The two runners must never collect each other's files, and the extension is
the boundary: `e2e/**/*.spec.ts` for Playwright, `tests/**/*.test.ts` and
`src/**/*.test.ts` for Vitest.

**The server under test is a production build**, started by the `webServer`
block as `npm run build && npx next start` on port 3100. Not `next dev`:
`cacheComponents` decides what prerenders at build time, so a dev server
would test a different application from the one that ships. `prebuild` seeds
the catalogue, so the data under test is the data the seed produces —
`e2e/fixtures.ts` holds the counts and ids that follow from it, and a product
added to `src/lib/data.ts` means updating that file, not loosening the
assertions.

**Two engines run: `chromium` and `webkit`.** WebKit needs
`npx playwright install webkit` once; Chromium arrives with the Storybook
project. The second engine paid for itself immediately — it found a real
focus-trap leak in `Dialog` that Chromium could not, because Safari keeps a
`<button>` out of the tab order. Write a test against behaviour rather than
against one engine's defaults: assert that focus never escapes the dialog,
not that Tab lands on a particular button, and open a dialog from the
keyboard when the test is about focus, because WebKit blurs a `<button>` on
click and Chromium does not.

**Firefox is deliberately absent from the project list.** Playwright 1.65.1
ships Firefox 159, and that build cannot start on macOS 27: every launch
dies with `Could not find profile folder`, through a forced reinstall and
with a profile directory created by hand. The binary itself runs, so it is
the build against this OS rather than the install. `playwright.config.ts`
carries the project entry commented out, ready for the release that fixes
it.

**`test.fail()` marks a known gap**, and three of them are recorded. Such a
test passes while the gap is open and turns the suite red the day it closes,
so a fix cannot land unnoticed and a bug cannot be quietly encoded as
correct behaviour. The gaps the end-to-end layer found:

- **`/search` shows no results with scripting off.** `CLAUDE.md` claimed the
  opposite, and this paragraph is the correction. The page is partially
  prerendered, so only the header, the footer and the "Searching…" fallback
  are in the shell. The results stream into a Suspense boundary **hidden**,
  and the script that reveals them never runs — the markup is in the
  document, invisible, under a spinner that never resolves. The storefront
  does keep the promise: `/` is fully static and works without scripting.
- **The sort form on `/search` cannot be reached with scripting off**, for
  the same reason: the `<select>` is inside the hidden region.
- **A missing product answers 200 on the first request.** `notFound()` fires
  inside a route whose shell is already prerendered, so the status line is
  committed before it runs: the body is the 404 page, the status says 200.
  Ask for the same id a second time and the cached render answers 404
  properly — which is why the test mints a fresh id each run. A visitor
  following a dead link takes the cold path.

One dead branch came out of the same test: `generateMetadata` in
`src/app/product/[id]/page.tsx` has a `"Product not found — Farmart"` title
that never renders, because `notFound()` replaces the whole document,
metadata included.

**`npm run test:report` writes the run to disk** and `/test-report.html`
displays it: totals, both projects, coverage lowest-first, and every test
grouped by file with failures expanded. Vitest's own JSON embeds the whole V8
coverage map and weighs 8 MB, so `scripts/test-report.ts` reduces it to a
~20 KB `public/test-report.json` and merges in `coverage-summary.json` — the
page fetches one file and has no CDN dependency. That script also re-raises a
failing run's exit code, because it runs after Vitest in the script chain.

**Two pages read that one file**, so they cannot tell different stories:
`/test-report.html` is the dashboard you scan while working, and
`/testing-report.html` is the document you send someone — A4 print rules,
page breaks, test cases grouped by `describe` block. `npm run test:report:pdf`
drives a headless browser at the second one and writes
`reports/farmart-testing-report.pdf`; the page stays the source of truth, so
the PDF cannot drift from it. That script needs a running server, because a
`file://` page is not allowed to fetch the JSON.

All three outputs are gitignored: a committed report is a claim about a run
nobody can see. The page says how long ago the run finished and warns when it is
over an hour old. Coverage is measured over `src/lib` and `src/app/api` only,
and `/test-coverage/index.html` is Vitest's own line-by-line report.

**`tests/api/meta.test.ts` holds the one test that guards a claim rather than
a behaviour:** every operation in `src/lib/openapi.ts` flagged
`x-implemented` must have a `route.ts`, and every operation without the flag
must not. `/docs` prints those badges, so an endpoint deleted or built
without the flag being updated makes the documentation lie. Nothing else
catches that.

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
- `/search` — search results. Partially prerendered: the header and footer are static, the results stream. Only "Load more" calls the HTTP API. It was designed to work with scripting off — the search box is a plain GET, the chips are links and sorting is a form that submits — but it does not: the streamed results arrive hidden and only a script reveals them, so without JavaScript the page shows the "Searching…" fallback and nothing else. `e2e/search.spec.ts` records that gap.
- `/overview` — the UI flow map. A React Flow canvas of every route and the links between them, drawn from `src/lib/site-map.ts`. Each node is the **real page**, scaled down — not a mock-up.
- `/docs` — the API contract. Renders `src/lib/openapi.ts` as a table of operations plus Swagger UI, which reads the same document from `/api/openapi.json`.
- `/api/openapi.json` — the OpenAPI 3.1 document as JSON, for Swagger UI, codegen and clients.
- `/api/hello` — a route handler returning `{ "message": "Hello World" }`. Nothing calls it.
- `/api/products`, `/api/categories`, `/api/brands`, `/api/promotions` — the implemented half of the contract, served from SQLite.
- `/api/schema.mmd` — the database schema as Mermaid `erDiagram` source, generated from `PRAGMA table_info` at request time.
- `/swagger.html` — plain Swagger UI over the same document, served as a static file from `public/`. Not a route, so it is not in `site-map.ts`; `/docs` is the richer reading of the spec.
- `/mermaid.html` — the catalogue schema as an ER diagram, also a static file. It holds no copy of the schema: it fetches `/api/schema.mmd` and renders it, so reseeding with a new column redraws the picture.
- `/test-report.html` — the last `npm run test:report` as a live dashboard, read from the gitignored `public/test-report.json`. `/test-coverage/` beside it is Vitest's own coverage report.
- `/testing-report.html` — the same run as a **printable document**: summary cards, a file table, every suite with its test cases, coverage. `npm run test:report:pdf` prints it to `reports/farmart-testing-report.pdf`.

When you add a route here, work through `## Adding or changing a route` — `/overview` does not update itself.

`/design`, `/overview` and `/docs` have **no inbound link from anywhere in the app** — they are reachable only by typing the URL, and so are the four static pages in `public/` (`/swagger.html`, `/mermaid.html`, `/test-report.html`, `/testing-report.html`). That is deliberate: all of them are developer tooling, not storefront pages, and `/overview` and `/docs` say so about themselves. `/search` is the exception among the newer routes — the header links to it from every page, so it is not an orphan node on the map.

**Server/client split.** Components are server components by default. Interactivity is pushed into the smallest possible client leaf (`ui/product-card-actions.tsx`, `storefront/tabbed-products.tsx`, `overlay/dialog.tsx`, `product/product-purchase.tsx`, `product/product-info-tabs.tsx`, `product/product-gallery.tsx`, `docs/swagger-explorer.tsx`, `search/search-load-more.tsx`) so cards, headers and page shells stay on the server. When adding state to something server-rendered, extract the stateful part rather than marking the whole file `"use client"`.

**Route bodies live in components, not in the route file.** `src/app/page.tsx`, `src/app/product/[id]/page.tsx`, `src/app/design/page.tsx`, `src/app/docs/page.tsx` and `src/app/search/page.tsx` each hold only their metadata, params and data lookups, then render one component: `StorefrontBands`, `ProductDetailBody`, `DesignSystemBody`, `ApiDocsBody` or `SearchBody`. `/search` adds the one wrinkle: it awaits `searchParams`, so the results component sits inside a `<Suspense>` and the shell around it still prerenders.

That split exists so `/overview` can mount the real page inside a scaled preview frame instead of a drawing of it. Keep it: putting markup back into a route file means the map silently stops matching the site. `/overview` itself is the exception — `OverviewPreview` is hand-drawn, because a `UiFlow` inside a `UiFlow` node recurses forever.

**`src/lib/site-map.ts`** is the route graph behind `/overview`: every route, and every link between them with the `file:line` that creates it. It is hand-maintained on purpose — Next.js can list the routes it builds, but nothing can tell you that a link renders as `href="#"` and goes nowhere, which is half of what the page exists to show. Update it when you add a route or change a link; the citations are there so it can be re-checked against the source.

**`src/lib/openapi.ts`** is the API contract behind `/docs` and
`/api/openapi.json`: one OpenAPI 3.1 document as a typed module, so the build
type-checks it and there is no second copy to drift. It is **designed from the
pages, not from a database** — every operation carries `x-ui-origin`, the
component that needs the call, the way `site-map.ts` cites the line that
creates a link. `x-implemented` says whether an operation is actually built.
Seven are: the four homepage reads plus the three `Meta` routes. Cart,
wishlist, reviews and the single-product read are contract only. Keep the flag honest —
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

**`scripts/` holds the three things that are run, not imported:**

| Script | Command | Writes |
| --- | --- | --- |
| `seed.ts` | `npm run db:seed` | the catalogue database |
| `test-report.ts` | after Vitest in `npm run test:report` | `public/test-report.json`, and the run's exit code |
| `export-test-report-pdf.ts` | `npm run test:report:pdf` | `reports/farmart-testing-report.pdf` |

They are plain Node with types stripped (`node scripts/seed.ts`), which is
why `tsconfig.json` sets `allowImportingTsExtensions` — a script imports
`../src/lib/data.ts` by its real filename.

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
| `src/components/docs/` | `/docs` — `ApiDocsBody` and the `SwaggerExplorer` client leaf |
| `src/components/search/` | `/search` — `SearchBody` and the `SearchLoadMore` client leaf |

One component per file, with its `*.stories.tsx` next to it. The folder names match the Storybook sidebar groups, so a component's docs are always findable from its path.

Prefer composing the primitives over writing new card or header markup. Import them from the barrel — `@/components/ui` re-exports all six, so consumers need one import line — but have a primitive's own story and its siblings import the specific file (`@/components/ui/stars`) to keep the barrel out of the dependency graph where it would be circular.

**`Dialog`** (`src/components/overlay/dialog.tsx`) is the only overlay. Its behaviour is part of the spec — Escape and scrim click close, focus is trapped and restored, body scroll locks — so use it rather than hand-rolling a modal. It is also the only component with a documented `focus-visible` ring.

**The Tab handler owns the whole cycle**, rather than intercepting only at the first and last focusable element. The shorter version worked in Chromium, where the engine's tab order matches the `FOCUSABLE` query, and leaked in Safari, which keeps a `<button>` out of the tab order unless the reader has turned on full keyboard access: one Tab from the close button skipped the footer entirely and landed on a product link behind the scrim. `e2e/storefront.spec.ts` found it. Do not shorten it back.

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

**Story titles mirror the folder**: `Primitives/*` for `ui/`, then
`Storefront/*`, `Product/*`, `Overlay/*`, `Overview/*`, `Docs/*` and
`Search/*`. Keep them in step when moving a file.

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
10. **Contract and tests, if the route serves data** — an operation in
    `src/lib/openapi.ts` with `x-ui-origin` and `x-implemented: true`, and a
    test in `tests/api/`. `tests/api/meta.test.ts` fails when the flag and
    the route file disagree, in either direction.

Then run the full loop: `npm run build`, `npm run lint`, `npm test`.

Two things that will not catch a stale map for you: the build does not read
`site-map.ts` against the router, and no test asserts the two agree. The
`file:line` citations on every edge exist so a human can re-check the map
against the source in a few minutes.

## Onboarding

`.claude/skills/onboard` is this repo's own skill (committed — see
`## Shared agent configuration` for what else in `.claude/` is). It is the operational path that this
file describes architecturally: seeding the catalogue on a fresh clone,
reseeding after a data change, adding rows without breaking the tests that
count them, taking a new table from `scripts/seed.ts` through to a route
handler and the spec, and the symptom-to-cause table for the failures that
actually happen here. Start there, or send someone else there, rather than
retyping the steps.

## Shared agent configuration

Three things in `.claude/` are committed; everything else there is vendored and
ignored (`.gitignore` lines 51-62). A fresh clone therefore gets them without
anyone running an installer.

| Path | What it is |
| --- | --- |
| `.claude/skills/onboard/` | this repo's own onboarding skill |
| `.claude/settings.json` | the shared plugin list and the Bash guard hook |
| `.claude/hooks/` | the scripts that `settings.json` names |

**`settings.json` and `hooks/` must stay committed together.** The hook is
registered with `onFailure: "block"`, so a clone that has the settings file but
not the script fails *every* Bash call rather than quietly running unguarded.
That is the intended direction for a safety guard — fail loudly — but it only
works if both files arrive. The command resolves the script through
`${CLAUDE_PROJECT_DIR:-.}`, never an absolute path, so it works in any clone.

`.claude/hooks/block-destructive-commands.sh` is a `PreToolUse` hook on `Bash`
that refuses two commands outright: a recursive force delete (`rm -rf`, in any
flag spelling, through `sudo`, or as the second half of `a && rm -rf b`) and a
force push (`--force`, `-f`, `--force-with-lease`, or a `+refspec`). It splits
the command on `;`, `&&`, `||` and `|` and resolves `basename`, so `/bin/rm -rf`
and `sudo rm -rf` are caught too. `rm -r`, `rm -i -r` and an ordinary
`git push -u` are deliberately allowed. It guards the agent's Bash tool only —
it is not an OS-level protection, and a command typed into a terminal by hand
is unaffected.

`settings.json` also carries `extraKnownMarketplaces` and `enabledPlugins` for
**caveman** (`JuliusBrussee/caveman`, pinned to `v5.1.0`), so the plugin
resolves on a fresh clone with no `claude plugin marketplace add` step. The
pin is deliberate: the plugin registers `SessionStart`, `SubagentStart`,
`UserPromptSubmit` and `SessionEnd` hooks that run on every prompt, and
third-party code with that reach should not change version underneath the team
without someone choosing it. Bump the `ref` to move it.

Note that `claude plugin install --scope project` rewrites this file and **drops
`onFailure`** from the hook. Re-add it after any plugin install here, and
re-run the check in `## Verifying the Bash guard` below.

### Verifying the Bash guard

Feed the checker a payload directly — nothing is executed:

```bash
jq -nc '{tool_name:"Bash",tool_input:{command:"rm -rf /tmp/x"}}' \
  | bash .claude/hooks/block-destructive-commands.sh
```

A denial prints JSON containing `"permissionDecision": "deny"`. An allowed
command prints nothing. Do not test by running a real `rm -rf` or
`git push --force`.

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
- **Error recovery (0/4)** — partly closed since. `/search` renders an empty
  state when nothing matches and shows the API problem's `title` with a **Try
  again** button when paging fails, and a product tab with no products says
  so. The rest still has nothing: no loading or out-of-stock state anywhere,
  and an unknown product id renders the framework's unstyled 404.
- **Consistency (2/4)** — closed. `tabbed-products` filters now: every product
  carries a `category` from the database, and the tab strip is built from
  `GET /api/categories?surface=tabs`, so the labels and the data use one
  spelling.

The first is still open: fixing it needs a cart provider, a `/cart` route and
a header driven from shared state. `src/lib/openapi.ts` already specifies the
five cart operations that would back it.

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
  not links — the storefront still renders dead ones (the header's logo,
  account, wishlist and Recently Viewed, the brand cards, every section
  header's "see all"), and the footer was added to fix the absence of help,
  not to deepen that. `site-map.ts` counts them per page; the category tiles
  came off that list when they became real `/search` links. The `tel:` link is the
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
