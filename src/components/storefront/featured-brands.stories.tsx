import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { storefrontFixture } from "@/lib/fixtures";
import { FeaturedBrands } from "@/components/storefront/featured-brands";

const meta = {
  title: "Storefront/FeaturedBrands",
  component: FeaturedBrands,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
Four tall promotional panels, each a coloured block with a giant emoji, an
eyebrow label and a title.

## Grid

One column on mobile, \`sm:grid-cols-2\`, then \`lg:grid-cols-4\`. Panels are a
fixed \`h-36\`, so the row stays level no matter how long the titles run — the
text sits outside the coloured block, underneath it.

## Per-brand colour

The background comes from \`brand.tone\`, a **Tailwind class string stored in
\`data.ts\`** rather than a token:

\`\`\`ts
{ title: "...", emoji: "...", tone: "bg-[#...]", label: "..." }
\`\`\`

That means the palette for this band lives in the data file, outside both
\`DESIGN.md\` and the \`@theme\` block. It is the second place (after \`Hero\`) where
a storefront colour escapes the token system. It works because Tailwind scans
\`data.ts\`, but a renamed or computed class would silently produce an unstyled
panel.

## Hover

\`group-hover:-translate-y-0.5\` lifts the block 2px and the title shifts to
\`{colors.primary}\`. A transform, not a shadow — consistent with depth being
reserved for product cards.

## Typography

The eyebrow is \`10px uppercase\` with \`tracking-[0.15em]\`. That wide letter
spacing is what makes 10px legible at all, and it is the smallest type on the
storefront.

## Data and links

Takes its cards as a prop, served by \`GET /api/brands\` from the \`brands\`
table. \`tone\` is a hex value applied as an inline style — a colour that comes
out of a database cannot be a Tailwind class, because the scanner only
generates classes it can see in source. Every panel links to \`#\`; there
are no brand pages.
        `,
      },
    },
  },
  args: { brands: storefrontFixture.brands },
} satisfies Meta<typeof FeaturedBrands>;

export default meta;
type Story = StoryObj<typeof meta>;

/** All four panels across one row. */
export const Default: Story = {};

/** Two-up, the tablet arrangement. */
export const TwoColumn: Story = {
  globals: { viewport: { value: "tablet" } },
  parameters: {
    docs: {
      description: {
        story:
          "At `sm` the panels pair up. Because the blocks are a fixed height and the captions sit below them, the two rows align without any equal-height trickery.",
      },
    },
  },
};
