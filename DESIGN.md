---
version: alpha
name: Farmart
description: >
  A bright, everyday grocery storefront. Farmart reads like a well-lit market
  aisle: warm amber signage over a near-white canvas, dense rows of small
  product cards, and red price tags that do the shouting so nothing else has
  to. Type is small and workmanlike, surfaces are flat, and the single warm
  accent is spent only on what the shopper should touch next.

colors:
  primary: "#F8B133"
  primary-dark: "#E09B1C"
  primary-soft: "#FDF3DD"
  ink: "#1F2024"
  muted: "#62646B"
  canvas: "#FFFFFF"
  surface: "#F6F6F6"
  scrim: "rgb(31 32 36 / 0.55)"
  hairline: "#E8E9EC"
  sale: "#D4341B"
  on-primary: "#1F2024"
  on-sale: "#FFFFFF"

typography:
  display-lg:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  heading-md:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  heading-sm:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  price:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0"
  body-md:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0"
  body-sm:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0"
  button:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0"
  caption:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 10px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  eyebrow:
    fontFamily: Geist, system-ui, sans-serif
    fontSize: 10px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.15em"

rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 20px
  xl: 24px
  section: 48px

elevation:
  flat: none
  raised: "0 1px 2px rgba(0,0,0,0.05)"
  card-hover: "0 8px 24px rgba(0,0,0,0.08)"
  menu: "0 10px 15px rgba(0,0,0,0.1)"
  dialog: "0 20px 40px rgba(0,0,0,0.16)"

layout:
  container: 1240px
  gutter: "{spacing.base}"
  grid-gap: "{spacing.md}"

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.lg}"
    hoverBackgroundColor: "{colors.primary-dark}"
  button-quiet:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.lg}"
    borderColor: "{colors.hairline}"
    hoverBorderColor: "{colors.ink}"
    hoverTextColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.lg}"
    elevation: "{elevation.raised}"
    hoverBackgroundColor: "{colors.primary}"
  product-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
    borderColor: transparent
    hoverBorderColor: "{colors.hairline}"
    hoverElevation: "{elevation.card-hover}"
  product-card-featured:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
    borderColor: "{colors.hairline}"
    elevation: "{elevation.card-hover}"
  category-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg} {spacing.sm}"
    borderColor: transparent
    activeBorderColor: "{colors.primary}"
    activeBackgroundColor: "{colors.canvas}"
  thumb:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    aspectRatio: "1 / 1"
  badge-sale:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-sale}"
    typography: "{typography.caption}"
    fontWeight: 700
    rounded: "{rounded.sm}"
    padding: "2px {spacing.xs}"
  badge-count:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "0 {spacing.xs}"
  input-field:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.muted}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm} {spacing.md}"
    borderColor: "{colors.hairline}"
    focusBorderColor: "{colors.primary}"
  tab:
    backgroundColor: transparent
    textColor: "{colors.muted}"
    activeTextColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    borderBottomColor: transparent
    activeBorderBottomColor: "{colors.primary}"
    padding: "0 0 {spacing.xs} 0"
  progress-bar:
    trackColor: "{colors.hairline}"
    fillColor: "{colors.primary}"
    rounded: "{rounded.full}"
    height: 4px
  dialog-overlay:
    backgroundColor: "{colors.scrim}"
    position: fixed
    padding: "{spacing.base}"
  dialog:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.muted}"
    titleTypography: "{typography.heading-sm}"
    bodyTypography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    elevation: "{elevation.dialog}"
    footerBorderColor: "{colors.hairline}"
    iconBackgroundColor: "{colors.primary-soft}"
    sizes:
      sm: 384px
      md: 448px
      lg: 576px
  dialog-danger:
    backgroundColor: "{colors.canvas}"
    titleColor: "{colors.sale}"
    iconBackgroundColor: "rgb(228 69 44 / 0.1)"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    elevation: "{elevation.dialog}"
  promo-panel:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.muted}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
---

## Overview

Farmart sells shelf-stable staples and fresh produce to people who already
know what they came for. The interface is therefore a catalogue, not a
showcase: it maximises how many products fit above the fold, and it uses
colour to rank them rather than to decorate them. Amber (`{colors.primary}`)
means "act" — the category bar, the Add To Cart button, the active tab
underline. Red (`{colors.sale}`) means "save" — discount flags and current
prices, never anything else. Everything that is merely information is grey
(`{colors.muted}`) at 10–12px.

The page is built from stacked, full-width bands separated by whitespace, with
the `Best Seller` and `Just Landing` bands dropped onto `{colors.surface}` so
the lower half of the page reads as a second chapter without needing a rule.

**Key Characteristics:**

- One warm accent, used only for interactive affordances and the brand bar.
- Red reserved exclusively for price and discount; it never becomes decoration.
- Flat surfaces by default — depth appears only on hover, and only on cards.
- Dense small type (10–12px dominates) so six products fit per row at 1240px.
- Square product thumbnails on `{colors.surface}`, so uneven packshots still
  line up on a shared baseline.
- Section headers follow one fixed recipe: title, muted "see all" link,
  optional control, arrows pushed right.

## Colors

### Brand & Accent

- `{colors.primary}` `#F8B133` — the Farmart amber. Category bar, primary
  buttons, active tab underline, progress fill, count badges, the hero's
  secondary promo panel.
- `{colors.primary-dark}` `#E09B1C` — hover state for anything filled with
  `{colors.primary}`. Never used as a resting fill.
- `{colors.primary-soft}` `#FDF3DD` — a 10%-ish wash of the amber. Backs the
  newsletter panel and the logo mark, and tints dropdown rows on hover.

### Surface

- `{colors.canvas}` `#FFFFFF` — page background, header, cards.
- `{colors.surface}` `#F6F6F6` — product thumbnails, category tiles, and the
  band behind the two tabbed product sections.

- `{colors.scrim}` `rgb(31 32 36 / 0.55)` — ink at 55%, behind a dialog. The
  only translucent value in the system.

Only two opaque surface levels exist. Anything that needs to separate from the
canvas either moves to `{colors.surface}` or takes a `{colors.hairline}`
border — it does not take a shadow. The scrim is the single exception, and it
exists to remove the page from play, not to create a third level.

### Hairlines

- `{colors.hairline}` `#E8E9EC` — every border in the system: header rules,
  input outlines, card borders on hover, the progress-bar track, the inactive
  half of a star rating.

### Text

- `{colors.ink}` `#1F2024` — headings, brand names, prices that are not on
  sale, button labels on amber. Near-black rather than black so that small
  type at 10–11px doesn't vibrate against white.
- `{colors.muted}` `#62646B` — product names, descriptions, captions, metadata,
  inactive tabs, placeholders. The default colour for body copy; `{colors.ink}`
  is the exception, not the rule.

### Semantic

- `{colors.sale}` `#D4341B` — discount badges, the current price, the countdown
  pill, the "15% OFF" headline. This is the only semantic colour defined.

## Typography

Geist (variable, via `next/font`) carries the whole page, with
`system-ui, sans-serif` behind it. A monospace variable is loaded by the
scaffold but unused in the storefront.

The scale is deliberately compressed: `{typography.display-lg}` at 26px is the
largest type on the page, and the gap from there to `{typography.body-md}` at
12px is crossed in only two steps. A grocery grid loses more from an oversized
headline than it gains.

- `{typography.display-lg}` — hero headline only.
- `{typography.heading-md}` — section titles (`Browse by Category`,
  `Top Saver Today`), 20px below the `sm` breakpoint.
- `{typography.heading-sm}` — the hero promo panel and the newsletter headline.
- `{typography.price}` — current price, cart total, the support phone number.
- `{typography.body-md}` — product names, dropdown rows, search input.
- `{typography.body-sm}` — nav links, buttons, tabs, form fields, brand titles.
- `{typography.button}` — all button and nav labels; semibold at 11px.
- `{typography.caption}` — review counts, "Sold: 36", old prices, badges.
- `{typography.eyebrow}` — brand labels above featured-brand titles and the
  "Grocery" line under the logo; uppercase, widely tracked.

### Principles

- Weight, not size, marks hierarchy inside a card: the brand name is 11px
  semibold `{colors.ink}` and the product name is 12px regular
  `{colors.muted}` directly beneath it.
- Product names clamp to two lines so every card in a row ends at the same
  height.
- Negative tracking applies to headings only; small type keeps default
  tracking, and only `{typography.eyebrow}` opens up.

### Note on Font Substitutes

The reference design uses a geometric commercial grotesk. Geist is the
substitute: same near-neutral skeleton, slightly wider apertures, and it ships
with the framework, so there is no third-party font request. If the real brand
face lands later, it swaps at the `fontFamily` key of every entry above and
nothing else changes.

## Layout

The page is a single column of full-bleed bands. Each band centres a
`{layout.container}` 1240px content box with `{layout.gutter}` side padding and
`{spacing.xl}` of vertical padding.

Grids inside a band:

- Categories — 8 columns at `lg`, 4 at `sm`, 2 below.
- Featured brands — 4 columns at `lg`, 2 at `sm`, 1 below.
- Top Saver — a `3fr / 1fr` split: a 4-up product grid beside the newsletter
  panel; the panel drops below the grid under `lg`.
- Best Seller / Just Landing — 6 columns at `lg`, 3 at `sm`, 2 below.
- Hero — a `1.75fr / 1fr` split that stacks under `lg`.

Gaps are `{layout.grid-gap}` between cards and `{spacing.base}` between larger
blocks. Section titles sit `{spacing.lg}` above their grid.

## Elevation

In the page itself there is effectively one shadow tier, and it is a hover
state. Only overlays go deeper.

- `{elevation.flat}` — the resting state of every card, tile and band.
- `{elevation.raised}` — buttons sitting on photography or colour (the hero's
  two Shop Now buttons), so they separate from the panel behind them.
- `{elevation.card-hover}` — a product card on hover, and the resting state of
  the one featured card per section that shows its quantity stepper.
- `{elevation.menu}` — the Shop By Category dropdown.
- `{elevation.dialog}` — the dialog panel. Twice the spread of
  `{elevation.card-hover}`, because it is the only element that floats over a
  scrim rather than over the page.

Hovering a product card raises it and adds a `{colors.hairline}` border at the
same time; the border, not the shadow, is what actually reads at this card size.

## Components

**`button-primary`** — amber fill, `{colors.ink}` label, `{rounded.md}`,
`{spacing.sm}` / `{spacing.lg}` padding. Add To Cart and Register Now. Darkens
to `{colors.primary-dark}` on hover. At most one per card.

**`button-quiet`** — white fill, `{colors.hairline}` border, `{colors.muted}`
label, same geometry as `button-primary`. The cancel slot in a dialog footer,
and the only secondary button in the system. Border and label both go
`{colors.ink}` on hover; it never gains a fill.

**`button-ghost`** — white fill on a coloured panel, `{elevation.raised}`,
otherwise identical geometry to `button-primary`. The hero's Shop Now buttons;
hovering fills it with `{colors.primary}`.

**`product-card`** — white, `{rounded.lg}`, `{spacing.md}` padding, transparent
border at rest. Fixed internal order: thumb, brand name, two-line product name,
stars with review count, price row, progress bar, "Sold: n". A discount badge
pins to the top-left and a wishlist heart fades in at the top-right on hover.

**`product-card-featured`** — the same card with its border and
`{elevation.card-hover}` always on, plus a quantity stepper, a running total
and a full-width `button-primary`. Exactly one per section, always first, so
the row has an anchor.

**`category-tile`** — `{colors.surface}`, `{rounded.lg}`, centred icon over a
two-line label. The active tile swaps to white with a `{colors.primary}`
border.

**`thumb`** — a 1:1 `{colors.surface}` box holding the product image. Square
regardless of packshot shape; this is what keeps a six-up row aligned.

**`badge-sale`** — `{colors.sale}` fill, white 10px bold, `{rounded.sm}`,
top-left of the card. Renders only when a discount exists.

**`badge-count`** — amber pill on the wishlist and cart icons, `{rounded.full}`,
10px bold `{colors.ink}`.

**`input-field`** — white, `{colors.hairline}` border, `{rounded.md}`, 11px.
Border turns `{colors.primary}` on focus. Used in the newsletter panel; the
header search is the same field stretched, with a category `select` welded to
its left edge and a search button to its right inside one shared border.

**`tab`** — 11px label, `{colors.muted}` at rest, `{colors.ink}` with a
`{colors.primary}` 2px underline when active. Rows scroll horizontally with the
scrollbar hidden rather than wrapping.

**`progress-bar`** — 4px `{rounded.full}` track in `{colors.hairline}` with a
`{colors.primary}` fill at `sold / stock`. Communicates scarcity, not loading.

**`dialog-overlay`** — a fixed `{colors.scrim}` layer with `{spacing.base}`
padding, centring the panel. Clicking it closes the dialog. It is the only
element in the system that covers the page.

**`dialog`** — white panel, `{rounded.lg}`, `{spacing.xl}` padding,
`{elevation.dialog}`. A round `{colors.primary-soft}` icon wash sits left of a
`{typography.heading-sm}` title with `{typography.body-md}` body copy beneath
it; a close button sits at the top-right. Optional content slots under the
body, and actions sit bottom-right above a `{colors.hairline}` rule — primary
last, never more than two. Three widths: `sm` 384px for confirmations, `md`
448px as the default, `lg` 576px for forms.

Behaviour is part of the spec: Escape and a scrim click both close it, focus
moves to the first focusable element on open and returns to the trigger on
close, Tab is trapped inside the panel, and body scroll locks while it is open.
This is the one component with a documented `focus-visible` ring —
`{colors.primary}`, 2px, 2px offset.

**`dialog-danger`** — the same panel with the title in `{colors.sale}`, a red
icon wash, and a `{colors.sale}` primary action. Used only for destructive
confirmations, and always at `sm`.

**`promo-panel`** — `{colors.primary-soft}`, `{rounded.lg}`, `{spacing.xl}`
padding, centred content. The newsletter sign-up; sized to match the height of
the product row beside it.

## Responsive Behavior

| Name | Width | Key Changes |
| --- | --- | --- |
| Base | < 640px | Everything stacks. Search drops to its own full-width row under the logo; cart total hides, icon stays. Product grids go 2-up. Section arrows hide. |
| sm | ≥ 640px | Categories 4-up, brands 2-up, product grids 3-up. Section arrows appear. Cart total returns. |
| lg | ≥ 1024px | Hero splits 1.75/1, categories go 8-up, brands 4-up, product grids 6-up, the newsletter panel moves beside the Top Saver row. Support phone number and Recently Viewed appear. |
| Max | 1240px | Container stops growing; gutters absorb the rest. |

### Touch Targets

Icon buttons in the header and the quantity stepper are the tight spots: at
base size they are 28px, under the 44px minimum. They carry `aria-label`s but
still need padding before shipping — see Known Gaps.

### Collapsing Strategy

Horizontal rails collapse by scrolling, not by wrapping: the main nav and both
tab rows use `overflow-x: auto` with the scrollbar hidden, so a narrow screen
loses nothing from the set. Grids collapse by column count, never by hiding
cards. Only two things disappear outright on small screens — the support phone
number and the Recently Viewed link — because both are duplicated elsewhere.

## Contrast

Both text tokens are chosen to clear WCAG AA (4.5:1) on every surface the
interface actually puts them on, not just on `{colors.canvas}`:

| Token | On canvas | On surface | On primary-soft | On the hero panel |
| --- | --- | --- | --- | --- |
| `{colors.muted}` `#62646B` | 5.9:1 | 5.5:1 | 5.4:1 | 4.5:1 |
| `{colors.sale}` `#D4341B` | 4.9:1 | 4.5:1 | — | — |

`{colors.sale}` is used both as text on `{colors.canvas}` and as a fill behind
`{colors.on-sale}` white. Contrast is symmetric, so one value satisfies both
directions.

The earlier values — `#7A7D85` and `#E4452C` — failed at 4.1:1 and 4.0:1. They
read as "grey" and "red" but neither cleared the bar, and `{colors.muted}` is
the colour nearly every secondary label on the storefront uses.

`{colors.ink}` at 70% over `{colors.primary}` measured 4.4:1 on the hero's side
promo and is now 75%, which reads 5.1:1.

**Nothing white is ever drawn on `{colors.primary}`.** White on `#F8B133`
measures 1.85:1. `arrow-buttons` shipped that way and is the one place the
`on-primary: {colors.ink}` token was contradicted; it now uses the token, at
8.78:1. The deterministic detector does not catch this — `›` is not counted as
text — so the rule is written here instead.

**`site-footer`** — `{colors.surface}` band above a `{colors.hairline}` top
rule, four columns at `lg`, two at `sm`, one below. Carries the brand block,
delivery rows from `productDetail.shipping`, three freshness lines from
`productDetail.highlights`, and support.

Every entry is a **statement, not a link**. There is no delivery, returns or
contact route, and the storefront already renders 36 `href="#"`; the footer
does not add more. The phone is a real `tel:` link because it works.

It exists because both storefront pages previously ended on their last product
card with no closing landmark, and because the header's phone number is
`hidden lg:block` — below `lg` the site carried no contact information at all.

## Known Gaps

- **No dark mode.** The scaffold's `prefers-color-scheme` block was removed;
  only the light palette is defined. `:root` declares `color-scheme: light` so
  the browser does not style form controls, scrollbars or any `light-dark()`
  value from a dependency for a dark desktop.
- **The type ramp sits below common legibility floors.** 10px and 11px carry
  most of the interface, and an external audit flags functional text under
  11px and body text under 12px as a legibility failure regardless of the
  token it comes from. The ramp is deliberate and unchanged, but it is a
  standing trade-off, not an oversight. Raising the floor would mean
  re-proportioning every card, rail and header in this file.
- **No real imagery.** Every product, brand and hero image is an emoji
  placeholder on `{colors.surface}`. Swapping in `next/image` will change card
  rhythm slightly.
- ~~**Focus-visible is specified on `dialog` only.**~~ Closed. `globals.css`
  now carries one `focus-visible` ring — 2px `{colors.ink}` at 2px offset — for
  every link, button, select, input and summary. `dialog` keeps its own amber
  and ink rings, which predate it and are specified per-element.
- **Touch targets under 44px** on the quantity stepper. The header's account,
  wishlist and cart controls were raised to 44px; the steppers were not, because
  they sit inside a 224px card where a 44px control would reflow the row.
- **No motion tokens.** Components name `transition-colors` and a translate on
  brand cards, but no duration, easing or reduced-motion rule is defined. The
  dialog consequently appears and disappears with no transition at all.
- **Carousel arrows are decorative.** The rails do not yet scroll
  programmatically, so no paging, loop or autoplay behaviour is specified.
- **Semantic colours are incomplete.** Only `{colors.sale}` exists — there is
  no success, warning, info, or disabled colour.
- **Contrast is verified for text tokens only.** `{colors.muted}` and
  `{colors.sale}` were measured against every surface they land on and now
  clear WCAG AA 4.5:1. Borders, icons and the `{colors.primary}` bar are not
  held to the 3:1 non-text minimum yet.
- **Empty and error states exist on `/search` and the product tabs only.**
  Both are the same recipe: a bordered `{colors.surface}` panel, an emoji at
  32–40px, a 12–13px bold line saying what happened, an 11px line saying what
  to do, and up to two buttons. A failed "load more" shows the API problem's
  title in `{colors.sale}` and relabels the button **Try again**. The recipe
  is not in the YAML yet, and the rest of the storefront still has none: an
  unknown product id renders the framework's unstyled 404, and there is no
  loading or out-of-stock state anywhere.
- **`/docs` embeds third-party markup that this file does not govern.** The
  Swagger UI explorer ships its own type ramp, palette and focus styles from a
  pinned CDN build, so the tokens below stop at the panel border. Same category
  as React Flow's attribution link on `/overview`: developer tooling, not a
  storefront surface. The page furniture around it — breadcrumb, heading,
  summary strip, operation table — is built from the tokens like any other
  page.
- ~~**Tabs reveal panels but do not filter.**~~ Closed. Every product carries a
  `category` from the database, so selecting a tab narrows the rail, and a
  category with nothing in it (Pet Foods) renders the empty panel described
  above. Filtering happens over the loaded set — the band holds six products
  and a round trip would cost more than it saves.
