import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductCardActions } from "@/components/ui/product-card-actions";
import { topSavers } from "@/lib/data";

const product = topSavers[0];

const meta = {
  title: "Primitives/ProductCardActions",
  component: ProductCardActions,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The footer that appears on a featured \`ProductCard\`: a compact quantity
stepper, a running total, and the Add To Cart button.

## Why this file exists

It is the clearest example of the codebase's server/client split. \`ProductCard\`
renders on the server — it is on screen 16 times per page and has no
interactivity of its own. The moment the featured variant needed state, the
answer was **not** to mark the card \`"use client"\`, but to extract the three
interactive rows into this leaf and import it.

The convention, from \`CLAUDE.md\`: when adding state to something
server-rendered, extract the stateful part rather than marking the whole file
client. \`ProductCardActions\`, \`TabbedProducts\`, \`Dialog\` and
\`ProductPurchase\` are the only \`"use client"\` files in the project.

## Compared with ProductPurchase

The two are deliberately similar but not shared:

| | \`ProductCardActions\` | \`ProductPurchase\` |
| --- | --- | --- |
| Where | inside a card in a rail | the product page buy box |
| Stepper padding | \`px-2 py-1\` | \`px-3 py-2\` |
| Buttons | Add To Cart only, full width | Add, Wishlist, Remove |
| Dialogs | confirmation only | confirmation + danger |
| Tracks \`inCart\` | no | yes |

Folding them into one component would mean a size prop, an actions prop and a
flag for the remove flow — three props to save roughly forty lines. They were
left separate.

## The dialog carries a link

Unlike the product page's version, this confirmation puts a "View product
details →" link in the \`Dialog\` children slot. From a rail the user has not
seen the product page yet, so the dialog offers it; from the product page that
link would point at the page they are already on.

## Clamp and total

Quantity is clamped to \`1 … product.stock\`, same as the buy box and with the
same missing disabled state at the limits. The total is
\`product.price * quantity\`, recalculated on render, with the figure in
\`{colors.sale}\` because it is a price.

## Accessibility

Both stepper buttons carry \`aria-label\`, and the number between them is
\`aria-live="polite"\` so a screen reader announces each change. That live region
is the only one in the project.
        `,
      },
    },
  },
  argTypes: {
    product: {
      description:
        "Supplies the unit price, the stock ceiling, and the name and id used in the confirmation dialog.",
      control: false,
      table: { type: { summary: "Product" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-56 rounded-lg border border-line bg-white p-3 shadow-card-hover">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProductCardActions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shown inside a card-width container, as it always appears in practice. */
export const Default: Story = {
  args: { product },
};

/** Stock of 2 — the stepper caps after one press. */
export const LowStock: Story = {
  args: { product: { ...product, stock: 2 } },
  parameters: {
    docs: {
      description: {
        story:
          "Useful for watching the `aria-live` region: the number stops announcing changes once the cap is hit, because the value no longer changes.",
      },
    },
  },
};

/** Add to cart to see the confirmation dialog and its product link. */
export const AddToCartFlow: Story = {
  args: { product },
  parameters: {
    docs: {
      description: {
        story:
          "Step the quantity first, then add — the dialog's description reports the exact quantity and line total. The link inside it is a `next/link` to `/product/{id}`, which Storybook renders but does not navigate.",
      },
    },
  },
};
