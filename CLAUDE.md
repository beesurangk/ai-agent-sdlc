# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

ถ้าพูดว่า "สุรางคนา" ให้พิมพ์กลับว่า "คนสวย"

## Commands

```bash
npm run dev              # dev server at http://localhost:3000
npm run build            # production build — also runs the TypeScript check
npm run lint             # eslint (flat config, eslint-config-next + eslint-plugin-storybook)
npm start                # serve the production build
npm run storybook        # Storybook at http://localhost:6006
npm run build-storybook  # static Storybook into storybook-static/ (gitignored)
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

**Server/client split.** Components are server components by default. Interactivity is pushed into the smallest possible client leaf (`ui/product-card-actions.tsx`, `storefront/tabbed-products.tsx`, `overlay/dialog.tsx`, `product/product-purchase.tsx`, `product/product-info-tabs.tsx`, `product/product-gallery.tsx`) so cards, headers and page shells stay on the server. When adding state to something server-rendered, extract the stateful part rather than marking the whole file `"use client"`.

**Route bodies live in components, not in the route file.** `src/app/page.tsx`, `src/app/product/[id]/page.tsx` and `src/app/design/page.tsx` each hold only their metadata, params and data lookups, then render one component: `StorefrontBands`, `ProductDetailBody` or `DesignSystemBody`.

That keeps a page's markup mountable outside its own route, so a story or another page can render the real thing rather than a copy of it. The `/overview` map relies on it.

**`src/lib/data.ts`** holds all mock catalogue data and the `getProduct` / `getRelatedProducts` lookups. Products are keyed by id prefix (`ts-`, `bs-`, `jl-`) for the three homepage rails. There is no backend.

**Components are grouped by domain**, each one sitting beside its Storybook file:

| Folder | Holds |
| --- | --- |
| `src/components/ui/` | the shared primitive set — `ProductCard`, `ProductCardActions`, `SectionHeader`, `Stars`, `Thumb`, `ArrowButtons` |
| `src/components/storefront/` | the homepage bands — `Hero`, `SiteHeader`, `BrowseByCategory`, `FeaturedBrands`, `TopSaverToday`, `TabbedProducts` |
| `src/components/product/` | product detail — `ProductGallery`, `ProductInfoTabs`, `ProductPurchase` |
| `src/components/overlay/` | `Dialog` and the `DialogDemo` specimen |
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
