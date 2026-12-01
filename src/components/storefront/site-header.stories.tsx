import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteHeader } from "@/components/storefront/site-header";

const meta = {
  title: "Storefront/SiteHeader",
  component: SiteHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The global header, on every route. Two stacked bars inside one
\`border-b border-line\` shell.

## Row 1 — identity, search, account

\`flex flex-wrap\` holding, in source order: logo, search form, then a right
cluster (\`ml-auto\`) with the support number, account, wishlist and cart.

The search form is the interesting part. It carries \`order-3\` on mobile and
\`md:order-none\` above, so it **drops to its own full-width line on small
screens** while staying inline on desktop — one of the few places this codebase
reorders flex children rather than restructuring the markup.

Inside it: a category \`<select>\`, a \`type="search"\` input, and a submit button.
The select is capped at \`shopByCategory.slice(0, 6)\` so the dropdown stays
short, while the mega menu below shows the full list.

## Row 2 — category navigation

A \`<details>\` element provides the "Shop By Category" dropdown. **No JavaScript
and no \`"use client"\`** — the open/close is native browser behaviour, which is
why this entire 156-line header stays a server component.

The trade-off: the panel cannot close on outside click or Escape, because
there is no handler to do it. A \`<details>\` closes only by clicking its own
summary. That is the deliberate price of keeping the header off the client
bundle.

Beside it, \`mainNav\` renders in a \`no-scrollbar overflow-x-auto\` list, so a
long nav scrolls sideways rather than wrapping — the codebase's standing rule
for horizontal rails.

## Badges

Cart and wishlist counts are **hard-coded** (\`2\` and \`3\`), as is the cart
total \`$2,690.50\`. There is no cart state anywhere in the project; these are
display placeholders.

## Colour

The only amber in the header is the "Shop By Category" summary bar and the two
count badges — amber marks interactive affordances and the brand bar, nothing
else. No red appears at all, because \`{colors.sale}\` is reserved for price and
discount and the cart total is deliberately not styled as one.

## Accessibility

Good coverage: \`role="search"\` on the form, \`sr-only\` labels on the input and
select, \`aria-label\` on every icon-only button, \`aria-label="Main"\` on the nav.
The known gap is that all links point at \`#\`.
        `,
      },
    },
  },
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The header at desktop width, with everything inline. */
export const Default: Story = {};

/** Mobile: search drops to its own row and the support number is hidden. */
export const Mobile: Story = {
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "`order-3` moves the search below the logo and icon cluster. The phone number (`hidden lg:block`) and the cart's text column (`hidden sm:block`) both drop out, leaving the icons.",
      },
    },
  },
};

/** Tablet, where the search is inline but the support number is still hidden. */
export const Tablet: Story = {
  globals: { viewport: { value: "tablet" } },
  parameters: {
    docs: {
      description: {
        story:
          "The in-between state worth checking: search has rejoined the first row at `md`, but the phone number does not return until `lg`.",
      },
    },
  },
};

/** The category mega menu, forced open. */
export const CategoryMenuOpen: Story = {
  render: () => (
    <div>
      <SiteHeader />
      <p className="mx-auto max-w-[1240px] px-4 py-4 text-[11px] text-muted">
        Click <strong className="text-ink">Shop By Category</strong> in the
        amber bar above. It is a native <code>&lt;details&gt;</code> element, so
        it opens without any JavaScript — and only closes by clicking the same
        bar again.
      </p>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The dropdown is absolutely positioned at `z-20` with `shadow-lg`, overlapping whatever follows the header. This is the one menu in the project that is not a `Dialog`.",
      },
    },
  },
};
