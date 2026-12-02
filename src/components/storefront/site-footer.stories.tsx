import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SiteFooter } from "@/components/storefront/site-footer";

const meta = {
  title: "Storefront/SiteFooter",
  component: SiteFooter,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The page's ending: a four-column band on \`{colors.surface}\` carrying delivery,
freshness, support and a copyright line.

## Why it exists

An Impeccable critique scored Help and Documentation **1/10** on a specific
finding: neither storefront page had a \`<footer>\` at all. Both simply stopped
after their last product card. Worse, the only contact information on the whole
site was the header's phone number, which is \`hidden lg:block\` — so a shopper
on a phone, or on a laptop narrower than 1024px, had no way to reach the store.

The critique's emotional reading was that a storefront ending mid-air "reads as
abandoned", and that a grocery shop owes its answer to *will it be fresh* and
*when does it arrive* **before** the shopper commits attention, not after. Both
answers previously lived only on the product page, below the buy box.

## Everything here is a statement, not a link

There is no \`/delivery\`, \`/returns\` or \`/contact\` route. The same critique
counted 36 \`href="#"\` on the storefront and named them the first thing a
visitor hits — so a footer of five more dead links would have deepened the
problem it was added to fix.

The one exception is the phone number, which is a real \`tel:\` link because that
one actually works from a phone.

## It reuses product data rather than restating it

Delivery rows come from \`productDetail.shipping\` and the freshness list from
\`productDetail.highlights\`, the same objects the product page renders. A
promise that appears in two places and can drift between them is worse than no
promise, and \`src/lib/data.ts\` is the single source.

That is also the known limit: \`productDetail\` is one shared object for all 16
products, so these are catalogue-wide claims. If per-product shipping ever
lands, the footer needs its own copy.

## Layout

One column on mobile, \`sm:grid-cols-2\`, then \`lg:grid-cols-4\`. The brand block
leads and the copyright sits under a hairline rule. Type stays inside the
project's 10–12px ramp; the only larger sizes are the wordmark and the phone
number, which is the thing the band exists to make findable.
        `,
      },
    },
  },
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four columns at desktop width. */
export const Default: Story = {};

/** Two-up, the tablet arrangement. */
export const Tablet: Story = {
  globals: { viewport: { value: "tablet" } },
  parameters: {
    docs: {
      description: {
        story:
          "Delivery and Freshness pair off beside the brand block. The `<dl>` rows stay `justify-between`, so the values keep their right edge.",
      },
    },
  },
};

/** Single column — the case the footer was added for. */
export const Mobile: Story = {
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "This is the viewport that justifies the component. The header's phone number is `hidden lg:block`, so before this band existed there was no contact information on a phone anywhere on the site.",
      },
    },
  },
};
