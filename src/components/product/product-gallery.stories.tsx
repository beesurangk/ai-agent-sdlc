import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductGallery } from "@/components/product/product-gallery";
import { productDetail } from "@/lib/data";

const meta = {
  title: "Product/ProductGallery",
  component: ProductGallery,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The left column of the product page: one large view with a strip of
thumbnails under it.

## How the views are assembled

\`main\` and \`thumbs\` arrive as separate props and are merged on render:

\`\`\`tsx
const views = [main, ...thumbs];
\`\`\`

So the product's own emoji is always view 0 and always selectable — the caller
does not have to repeat it inside \`thumbs\`. Selection is an index into that
merged array, held in \`useState\`.

## Why the big view does not reuse Thumb

\`Thumb\` locks its glyph at \`text-4xl\`. This panel needs \`120px\`, so it builds
its own \`aspect-square rounded-lg bg-surface\` tile instead of composing the
primitive. The shared styling is duplicated rather than abstracted — a
deliberate call, since one more size variant on \`Thumb\` would be a prop used
exactly once.

## The thumbnail strip

\`grid-cols-5\`, fixed. Five views fill the row exactly; fewer leave gaps on the
right, more wrap to a second row. Nothing scrolls — this is a grid, not one of
the storefront's horizontal rails.

The selected thumb takes \`border-brand bg-white\`, lifting off the grey; the
rest are transparent-bordered and gain a hairline on hover.

## Discount flag

The same red badge as \`ProductCard\`, positioned \`left-4 top-4\` instead of
\`left-3 top-3\` because the panel is larger. It sits on the main view only, not
on the thumbs.

## Accessibility

Each thumb is a button with \`aria-label="View 2 of 5"\` and \`aria-current\`
marking the active one. The main view's glyph is \`aria-hidden\` with the product
name supplied beside it in an \`sr-only\` span — so a screen reader hears the
product, not an emoji.

The gap: changing view updates no live region, so the switch is silent to
assistive tech beyond \`aria-current\`.
        `,
      },
    },
  },
  argTypes: {
    main: {
      description:
        "The product's primary emoji. Always becomes view 0 — do not repeat it in `thumbs`.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    thumbs: {
      description:
        "Additional views appended after `main`. Four is the number that fills the five-column strip exactly.",
      control: "object",
      table: { type: { summary: "string[]" } },
    },
    discount: {
      description:
        "Percentage badge on the main view. Omit for no badge — `0` also hides it, since the check is truthiness.",
      control: "number",
      table: { type: { summary: "number | undefined" } },
    },
    name: {
      description:
        "Product name, rendered `sr-only` as the accessible label for the main view.",
      control: "text",
      table: { type: { summary: "string" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[420px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProductGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Five views and a discount badge — the full product page arrangement. */
export const Default: Story = {
  args: {
    main: "🧃",
    thumbs: productDetail.gallery,
    discount: 25,
    name: "Fresh Orange Juice 1L",
  },
};

/** No badge: a product at full price. */
export const WithoutDiscount: Story = {
  args: {
    main: "🥬",
    thumbs: productDetail.gallery,
    name: "Organic Green Lettuce",
  },
  parameters: {
    docs: {
      description: {
        story:
          "With `discount` omitted the main view's top-left corner is clear. Nothing shifts — the badge is absolutely positioned, so its presence never affects layout.",
      },
    },
  },
};

/** A single view: the strip renders one lonely thumb. */
export const SingleView: Story = {
  args: {
    main: "🍓",
    thumbs: [],
    name: "Fresh Strawberries 500g",
  },
  parameters: {
    docs: {
      description: {
        story:
          "`grid-cols-5` holds its track width, so the one thumb stays small on the left with four empty columns beside it. Arguably the strip should hide itself below two views — it does not.",
      },
    },
  },
};

/** More views than the strip has columns. */
export const ManyViews: Story = {
  args: {
    main: "🧃",
    thumbs: ["🥤", "🍹", "🧊", "🍊", "🥛", "🫗"],
    discount: 10,
    name: "Fresh Orange Juice 1L",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Seven views wrap onto a second row of five. The `key` is `${view}-${i}`, so duplicate emoji across views do not collide.",
      },
    },
  },
};
