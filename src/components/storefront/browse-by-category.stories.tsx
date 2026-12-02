import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { storefrontFixture } from "@/lib/fixtures";
import { BrowseByCategory } from "@/components/storefront/browse-by-category";

const meta = {
  title: "Storefront/BrowseByCategory",
  component: BrowseByCategory,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
Eight category tiles under a \`SectionHeader\`. The simplest band on the
storefront — 29 lines, no state, no interactivity beyond hover.

## Responsive grid

\`grid-cols-2\` → \`sm:grid-cols-4\` → \`lg:grid-cols-8\`. The counts are chosen so
the eight categories always divide evenly: four rows, two rows, then one. No
orphan tile on any breakpoint.

This is the one band that **wraps rather than scrolls**. Everywhere else a
horizontal rail collapses with \`overflow-x-auto\`; here the set is small and
fixed, so a grid reads better than a scroller.

## Tile states

Each tile is transparent-bordered at rest and gains \`border-brand bg-white\` on
hover, lifting off the \`bg-surface\` fill. Same flat-at-rest, accented-on-hover
pattern the cards use, minus the shadow — \`DESIGN.md\` reserves depth for
product cards only.

## The hard-coded active tile

\`i === 1\` gets the hover treatment permanently:

\`\`\`tsx
i === 1 ? "border-brand bg-white" : "border-transparent"
\`\`\`

The **second** tile is styled as selected regardless of the route, the data, or
anything the user did. It is a visual placeholder for a selection state that
has no logic behind it, and it will look wrong the moment categories become
real links. Driving it from the current route — or dropping it until then — is
the open item here.

## Data

Takes its tiles as a prop, served by \`GET /api/categories?surface=tiles\`.
Each tile links to \`/search?category=<slug>\`, and the highlighted tile is the
\`featured\` column in the database rather than the index \`1\`.
Every tile links to \`#\`.

## Accessibility

A \`<ul>\` of \`<a>\` elements, so the set is announced as a list. The emoji
carries \`aria-hidden\` and the category name beside it is the accessible name —
the right split.
        `,
      },
    },
  },
  args: { categories: storefrontFixture.categories },
} satisfies Meta<typeof BrowseByCategory>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The full band at desktop width — all eight tiles on one row. */
export const Default: Story = {};

/** Two columns, four rows. */
export const Mobile: Story = {
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "At `grid-cols-2` the tiles get much wider than tall. The `py-5` padding and centred column keep the emoji and label from drifting apart.",
      },
    },
  },
};
