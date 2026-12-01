import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductCard } from "@/components/ui/product-card";
import { bestSellers, topSavers } from "@/lib/data";

const base = topSavers[0];

const meta = {
  title: "Primitives/ProductCard",
  component: ProductCard,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The single most reused component in the storefront. Every rail — Top Saver,
Best Sellers, Just Landing, Related Products — is a grid of these.

## Anatomy, top to bottom

1. **Discount flag** (\`absolute left-3 top-3\`) — only when \`product.discount\`
   is set. \`{colors.sale}\` red, uppercase, 10px.
2. **Wishlist heart** (\`absolute right-3 top-3\`) — \`opacity-0\` until the card
   is hovered, via \`group-hover\`.
3. **Thumb** — square emoji tile, wrapped in a \`Link\` to \`/product/{id}\`.
4. **Brand**, then **name** clamped to two lines (\`line-clamp-2\`).
5. **Stars** plus review count.
6. **Price** in sale red, with \`oldPrice\` struck through beside it when present.
7. **Sold bar** — a progress track whose width is \`sold / stock\`.
8. **Actions** — only when \`featured\`.

## The featured switch

\`featured\` changes two unrelated things at once, which is worth knowing before
you use it:

| | \`featured={false}\` | \`featured\` |
| --- | --- | --- |
| Border | transparent, appears on hover | always visible hairline |
| Shadow | on hover only | always raised |
| Footer | none | quantity stepper + Add To Cart |

So it is not a visual variant — it is "this card is also a buy surface".
Rails use it on the first item only (\`featured={i === 0}\`), which is why each
band has exactly one card you can purchase from without opening the product
page.

## Depth rule

Flat by default, raised on hover. \`DESIGN.md\` records this as a global rule:
surfaces are flat, depth appears on hover and **only on cards**. Overlays are
the single exception. A featured card breaks the "flat at rest" half of that
rule deliberately, to mark itself out of the grid.

## Sold bar arithmetic

\`Math.min(100, Math.round((sold / stock) * 100))\` — clamped at the top so a
product that oversold never overflows its track, but **not guarded against
\`stock === 0\`**, which would divide by zero and produce \`NaN\`. No catalogue
entry hits that today.

## Server component

This stays on the server. The only interactive part, the footer, lives in
\`product-card-actions.tsx\` behind \`"use client"\`. The wishlist heart is a bare
\`<button>\` with no handler — it hovers, but does nothing yet.
        `,
      },
    },
  },
  argTypes: {
    product: {
      description:
        "The catalogue record. Drives every piece of text, the emoji, both prices, the rating and the sold bar.",
      control: "object",
      table: { type: { summary: "Product" } },
    },
    featured: {
      description:
        "Pins the border and shadow on, and appends the quantity stepper + Add To Cart footer. Rails set this on the first card only.",
      control: "boolean",
      table: { defaultValue: { summary: "false" }, type: { summary: "boolean" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProductCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The everyday card. Hover it to see the border, shadow and heart appear. */
export const Default: Story = {
  args: { product: base, featured: false },
};

/** The buy-capable variant used once per rail. */
export const Featured: Story = {
  args: { product: base, featured: true },
  parameters: {
    docs: {
      description: {
        story:
          "Permanently raised, and carrying the stepper footer. The total beside the stepper is live — step the quantity and watch it recalculate.",
      },
    },
  },
};

/** No discount and no old price — the shortest the card ever gets. */
export const WithoutDiscount: Story = {
  args: {
    product: {
      ...base,
      discount: undefined,
      oldPrice: undefined,
    },
    featured: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Both the red flag and the struck-through price are conditional. With neither, the price row holds a single value and the card's top-left corner is clear.",
      },
    },
  },
};

/** Nearly sold out: the bar runs almost the full track. */
export const AlmostSoldOut: Story = {
  args: {
    product: { ...base, sold: 96, stock: 100 },
    featured: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "96% fill. The bar is 4px tall and uses `--color-brand` on a `--color-line` track, so it reads as scarcity without competing with the price.",
      },
    },
  },
};

/** A long product name, hitting the two-line clamp. */
export const LongName: Story = {
  args: {
    product: {
      ...base,
      name: "Organic Cold-Pressed Valencia Orange Juice With No Added Sugar, 1 Litre Family Bottle",
    },
    featured: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`line-clamp-2` truncates with an ellipsis so cards in a grid row keep equal height. The full name is still in the DOM for screen readers and the link's `aria-label`.",
      },
    },
  },
};

/** Six cards in a rail, matching how the storefront lays them out. */
export const InRail: Story = {
  args: { product: base },
  decorators: [],
  render: () => (
    <ul className="grid w-[1100px] grid-cols-6 gap-3">
      {bestSellers.slice(0, 6).map((product, i) => (
        <li key={product.id}>
          <ProductCard product={product} featured={i === 0} />
        </li>
      ))}
    </ul>
  ),
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "The real arrangement: one featured card leading five plain ones. This is the specimen to check when changing card padding or the sold-bar height, because equal row height depends on every card agreeing.",
      },
    },
  },
};
