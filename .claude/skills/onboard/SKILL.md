---
name: onboard
description: "Get this repo running from a clone: seed the catalogue database, verify the app, and add or change the seed data. Use when starting work here, when a page or API returns nothing, when the database is missing or stale, or when the catalogue needs new products, categories, brands or promotions."
user-invocable: true
argument-hint: "[setup | reseed | add-data | new-table | verify | tour]"
---

Farmart is a Next.js 16 grocery storefront whose catalogue lives in SQLite.
**The database is generated, never committed**, so a fresh clone renders
nothing until it is seeded. That is the first thing to fix, and the reason
this skill exists.

Read `CLAUDE.md` for the architecture; this skill is the operational path.

## setup — a clone to a running app

```bash
npm install          # Node 22.5+ (node:sqlite); developed on 25
npm run dev          # `predev` seeds the database first, then serves :3000
```

That is the whole setup. `npm run db:seed` runs on its own before both `dev`
and `build`, so there is no separate step to forget.

Expect on the way past:

- `Seeded …/catalogue.db: 10 categories, 16 products, 4 brands, 3 promotions`
- one `ExperimentalWarning: SQLite is an experimental feature` per process —
  the price of having no native dependency, not a problem to fix

Then confirm the data actually reached the page before doing anything else:

```bash
curl -s "http://localhost:3000/api/products?q=milk&limit=3" | head -c 200
```

Two products come back. If the homepage renders but every rail is empty, the
seed did not run — see **Troubleshooting**.

## Where the data comes from

| File | Role |
| --- | --- |
| `src/lib/data.ts` | The catalogue as TypeScript. **The source of truth**, and also the fixtures Storybook and `/overview` render |
| `scripts/seed.ts` | Turns it into tables. Drops and recreates everything, so it is always safe to re-run |
| `src/lib/db/path.ts` | Where the file lands: `node_modules/.cache/farmart/catalogue.db` |
| `src/lib/db/queries.ts` | Every read, shared by the pages and the HTTP routes |

The seed adds two things `data.ts` does not carry, because the API contract
requires them: a **category on every product** (hand-mapped in
`productCategory`) and **money as integer minor units** (`16.0` → `1600`).

**Never move the database into the repo tree.** Turbopack's dev watcher counts
a file read during render as a dependency of the page that read it, so a
database under `data/` makes `next dev` recompile in a loop and the page
reloads before it can hydrate. To inspect it with a GUI, point both commands
somewhere else instead:

```bash
FARMART_DB_PATH=/tmp/farmart.db npm run db:seed
FARMART_DB_PATH=/tmp/farmart.db npm run dev
```

## reseed — after changing data or schema

```bash
npm run db:seed
```

The dev server picks it up on the next request; no restart. Reseed after any
edit to `src/lib/data.ts` or `scripts/seed.ts`, and whenever a query returns
something that contradicts the source.

## add-data — new products, categories, brands, promotions

1. **Add the row to `src/lib/data.ts`**, in the array that matches the rail
   (`topSavers`, `bestSellers`, `justLanding`) or list. Keep the id prefix:
   `ts-`, `bs-`, `jl-` are what become the `rail` column.
2. **Map the category** in `productCategory` in `scripts/seed.ts`. The seed
   throws `No category mapped for product <id>` rather than guessing — every
   product must have one, or the tab strips cannot filter.
3. A category spelled differently in two lists needs an entry in
   `categoryAlias` unless `toSlug` already merges the two (`&` becomes `and`;
   a plural does not merge — that is why `Coffee & Teas` is aliased).
4. `npm run db:seed`, then reload.
5. **Fix the tests that count rows.** This is the step people miss: the suite
   asserts the catalogue's exact size, and those numbers are deliberate, not
   incidental.

   | Test | Asserts |
   | --- | --- |
   | `tests/api/products.test.ts` | `total: 16`, rail sizes, `bs-*` order, which ids match a search |
   | `tests/api/catalogue.test.ts` | 10 categories, counts summing to 16, 8 tiles, 4 brands, 3 promotions |
   | `tests/storefront.test.ts` | band lengths on the homepage |

6. `npm test`, then `npm run build`.

## new-table — a new entity end to end

Follow the whole chain; each link is checked by something.

1. `scripts/seed.ts` — `CREATE TABLE` in `SCHEMA`, plus the inserts.
2. `src/lib/api/shapes.ts` — the wire type and its mapper. No database import
   belongs in this file; client components read it.
3. `src/lib/db/queries.ts` — the read. **Keep it synchronous**: that is what
   lets `/` stay a static prerender under `cacheComponents`.
4. `src/app/api/<name>/route.ts` — validate parameters, answer RFC 9457
   problems through `src/lib/api/problem.ts`, never a bare 400.
5. `src/lib/openapi.ts` — the operation, with `x-ui-origin` naming the
   component that needs it and `x-implemented: true`. A test in
   `tests/api/meta.test.ts` fails if the flag and the route file disagree.
6. `tests/api/<name>.test.ts` — the real handler, a real `Request`, no mocks.
7. `/mermaid.html` needs nothing: it reads the live schema per request.

## verify — the loop that gates a change

```bash
npm run build     # also the TypeScript check; fails on a type error
npm run lint
npm test          # backend + storybook, 143 tests today
```

Then look at the rendered result, which no test asserts: `/` for the rails
and the category tabs, `/search?q=milk` for results, `/search?q=zzz` for the
empty state.

## tour — what is already built

| URL | Shows |
| --- | --- |
| `/` | The storefront, served from SQLite, static |
| `/search?q=` | Search; first screen works without JavaScript, paging calls the API |
| `/docs` | The API contract, with Built/Designed per operation |
| `/swagger.html` | The same spec in plain Swagger UI |
| `/mermaid.html` | The database schema, read live with `PRAGMA table_info` |
| `/overview` | Every route and link, each node the real page |
| `/design` | The living design system |
| `/test-report.html` | The last test run; `/testing-report.html` is its printable form |

None of these link in from the storefront — type the URL. They are developer
tooling, and `npm run test:report` must have run before the last two say
anything.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Could not open the catalogue database at …` | Not seeded, or `npm ci` wiped `node_modules`. `npm run db:seed` |
| Rails and search render empty | Same, or the seed failed — rerun it and read its output |
| `next dev` recompiles on every request | A file the page reads lives inside the watched tree. Keep the database in `node_modules/.cache` |
| `ExperimentalWarning: SQLite` | Expected, once per process. `node:sqlite` is the reason there is no native module to rebuild |
| `UNIQUE constraint failed: categories.slug` | Two category names slug to one value. Alias them in `categoryAlias` instead of adding a row |
| A test fails on a count after adding data | Correct, see **add-data** step 5 |
| `/test-report.html` says there is no report | `npm run test:report` — its output is gitignored |

## Two things not to do

- Do not commit the database, `public/test-report.json`, `public/test-coverage/`
  or `reports/`. They are build output, and a committed report is a claim
  about a run nobody can see.
- Do not run `/impeccable init` or `npx impeccable world` here. Both overwrite
  `DESIGN.md`, which is the design contract this repo is built from.
