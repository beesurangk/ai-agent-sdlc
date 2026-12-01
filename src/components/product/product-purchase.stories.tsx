import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductPurchase } from "@/components/product/product-purchase";
import { topSavers } from "@/lib/data";

const product = topSavers[0];

const meta = {
  title: "Product/ProductPurchase",
  component: ProductPurchase,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The buy box on the product page: quantity stepper, running total, and the
action row. It also owns both dialogs the page can raise.

## The state it holds

Four pieces, all local:

| State | Purpose |
| --- | --- |
| \`quantity\` | the stepper value, clamped to \`1 … product.stock\` |
| \`inCart\` | how many have been added, accumulated across adds |
| \`added\` | whether the confirmation dialog is open |
| \`confirmRemove\` | whether the danger dialog is open |

\`inCart\` is what makes the Remove button appear — it is rendered only when
\`inCart > 0\`, so the action row grows from two buttons to three after the
first add.

## The clamp

\`\`\`tsx
setQuantity((q) => Math.min(product.stock, q + 1))
\`\`\`

Increment stops at \`stock\`, decrement at \`1\`. The buttons are never disabled at
the limits — they simply stop changing the number, so a user hitting the cap
gets no feedback. Disabling them would be the honest fix.

## Both Dialog tones in one component

This is the only place in the codebase that mounts both variants, which makes
it the reference for how they pair:

- **\`added\`** — \`size="md"\`, default tone, "Keep Shopping" beside "View Cart".
  Its description reports the quantity, the line total *and* the running
  \`inCart\` count.
- **\`confirmRemove\`** — \`size="sm"\`, \`tone="danger"\`, with
  \`DialogPrimaryAction tone="danger"\`. Confirming resets \`inCart\` to 0, which
  removes the button that opened it.

Both dialogs are always mounted and gated on their \`open\` prop, rather than
conditionally rendered. \`Dialog\` returns \`null\` when closed, so this costs
nothing and keeps the close transition path simple.

## Nothing persists

There is no cart in this project. \`inCart\` lives in this component's state and
resets on navigation or reload, and the header's "3" badge is a hard-coded
literal that never changes. The buy box is a faithful interaction specimen
with no backend behind it.

## Styling notes

Add To Cart is \`button-primary\` (amber fill, ink text). Wishlist is
\`button-quiet\` (hairline border, no fill). Remove is a quiet button whose hover
goes to \`{colors.sale}\` — the destructive affordance earns red on hover only,
never at rest.
        `,
      },
    },
  },
  argTypes: {
    product: {
      description:
        "Supplies the unit price for the running total and `stock` as the stepper's upper bound. Name and price also appear in both dialog descriptions.",
      control: false,
      table: { type: { summary: "Product" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[460px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProductPurchase>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The full flow. Step the quantity, add to cart, then use the Remove button
 * that appears to reach the danger dialog.
 */
export const Default: Story = {
  args: { product },
};

/** Stock of 3, so the stepper caps almost immediately. */
export const LowStock: Story = {
  args: { product: { ...product, stock: 3 } },
  parameters: {
    docs: {
      description: {
        story:
          "Press + four times. The number stops at 3 and the button keeps looking pressable — the missing disabled state in practice.",
      },
    },
  },
};

/** An expensive item, to check the total's formatting. */
export const HighPrice: Story = {
  args: { product: { ...product, price: 1299.5, oldPrice: 1599 } },
  parameters: {
    docs: {
      description: {
        story:
          "`toFixed(2)` with no thousands separator, so ten units reads `$12995.00`. Fine for a grocery catalogue, worth revisiting if the price range ever widens.",
      },
    },
  },
};
