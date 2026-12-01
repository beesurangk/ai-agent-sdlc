# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

ถ้าพูดว่า "สุรางคนา" ให้พิมพ์กลับว่า "คนสวย"

## Commands

```bash
npm run dev     # dev server at http://localhost:3000
npm run build   # production build — also runs the TypeScript check
npm run lint    # eslint (flat config, eslint-config-next)
npm start       # serve the production build
```

There is no test runner configured. `npm run build` plus `npm run lint` is the full verification loop; the build fails on type errors, so there is no separate `tsc` script.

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

- `/` — the storefront, assembled in `src/app/page.tsx` from band components in `src/components/`.
- `/design` — the living design system. It renders from `design-tokens.ts` and mounts the *real* components as specimens, so a component change shows up here automatically. Add a `<Specimen>` whenever you add a component.
- `/product/[id]` — product detail, prerendered for every id via `generateStaticParams`.

**Server/client split.** Components are server components by default. Interactivity is pushed into the smallest possible client leaf (`product-card-actions.tsx`, `tabbed-products.tsx`, `dialog.tsx`, `product-purchase.tsx`) so cards, headers and page shells stay on the server. When adding state to something server-rendered, extract the stateful part rather than marking the whole file `"use client"`.

**`src/lib/data.ts`** holds all mock catalogue data and the `getProduct` / `getRelatedProducts` lookups. Products are keyed by id prefix (`ts-`, `bs-`, `jl-`) for the three homepage rails. There is no backend.

**`src/components/ui.tsx`** is the shared primitive set — `ProductCard`, `SectionHeader`, `Stars`, `Thumb`, `ArrowButtons`. Prefer composing these over writing new card or header markup.

**`Dialog`** (`src/components/dialog.tsx`) is the only overlay. Its behaviour is part of the spec — Escape and scrim click close, focus is trapped and restored, body scroll locks — so use it rather than hand-rolling a modal. It is also the only component with a documented `focus-visible` ring.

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
