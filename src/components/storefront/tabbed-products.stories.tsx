import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TabbedProducts } from "@/components/storefront/tabbed-products";
import { storefrontFixture } from "@/lib/fixtures";

const { tabs, bestSellers, justLanding } = storefrontFixture;

/** Tabs for the stories that are about the strip rather than the data. */
const named = (...names: string[]) =>
  names.map((name) => ({ slug: name.toLowerCase().replace(/\W+/g, "-"), name }));

const meta = {
  title: "Storefront/TabbedProducts",
  component: TabbedProducts,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The only configurable band on the storefront. A title, a row of filter tabs, and
a six-column grid of \`ProductCard\`s. \`page.tsx\` mounts it twice — once for
Best Sellers, once for Just Landing — with different data.

## Props over hard-coded data

Where \`BrowseByCategory\` and \`FeaturedBrands\` import from \`data.ts\` directly,
this component takes everything as props. That is what lets one implementation
serve two bands, and it is the pattern to follow when a third rail is added.

## Client component — and why

\`"use client"\` sits at the top because of exactly one piece of state:

\`\`\`tsx
const [active, setActive] = useState(tabs[0]);
\`\`\`

This is the deliberate exception to the codebase's server-first rule. The
convention is to push interactivity into the smallest possible leaf
(\`ProductCardActions\`, \`Dialog\`), but here the tab row and the grid are a
single visual unit, so splitting them would mean lifting state through a
boundary for no gain.

## The tabs are decorative

Clicking a tab moves the amber underline. **It does not filter the grid.**
\`products\` renders in full whatever \`active\` is — there is no \`filter\`
anywhere in the file. The tab labels in \`bestSellerTabs\` have no corresponding
field on \`Product\`, so there is nothing to filter *by* yet.

This is the largest behavioural gap in the storefront: the control looks live,
responds instantly, and changes nothing. Closing it needs a category field on
\`Product\` and a filter in the render.

## Tab row behaviour

\`role="tablist"\` with \`aria-selected\` on each \`role="tab"\` button, inside
\`no-scrollbar overflow-x-auto\`. Long tab sets scroll sideways rather than
wrapping — the standing rail rule.

The ARIA is incomplete: there are no \`tabpanel\` elements and no
\`aria-controls\`, so a screen reader announces a tab list that governs nothing.
Since the tabs do not filter yet, that is at least consistent.

## featureFirst

Unlike the other bands, raising the first card is **opt-in**. \`page.tsx\` turns
it on for Best Sellers and leaves it off for Just Landing, so the storefront
does not stack two featured cards in consecutive bands.
        `,
      },
    },
  },
  argTypes: {
    title: {
      description: "Band heading. Also used as the tab list's `aria-label`.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    tabs: {
      description:
        "Filter labels. The first becomes the initial selection. Currently cosmetic — selecting one does not filter `products`.",
      control: "object",
      table: { type: { summary: "string[]" } },
    },
    products: {
      description:
        "Cards to render. All of them show regardless of the active tab.",
      control: false,
      table: { type: { summary: "Product[]" } },
    },
    featureFirst: {
      description:
        "Gives the first card the raised border and the Add To Cart footer.",
      control: "boolean",
      table: {
        defaultValue: { summary: "false" },
        type: { summary: "boolean" },
      },
    },
  },
} satisfies Meta<typeof TabbedProducts>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Best Sellers band exactly as `page.tsx` mounts it. */
export const BestSellers: Story = {
  args: {
    title: "Best Seller Products",
    tabs,
    products: bestSellers,
    featureFirst: true,
  },
};

/** The Just Landing band — same component, no featured card. */
export const JustLanding: Story = {
  args: {
    title: "Just Landing",
    tabs: named("Fruits", "Dairy", "Bakery"),
    products: justLanding,
    featureFirst: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "With `featureFirst` off, every card is flat at rest and raises only on hover. Side by side with the story above, this is the clearest view of what the flag does.",
      },
    },
  },
};

/** Many tabs, forcing the row to scroll. */
export const ManyTabs: Story = {
  args: {
    title: "Everything In Store",
    tabs: named(
      "Fruits",
      "Vegetables",
      "Dairy",
      "Bakery",
      "Frozen",
      "Beverages",
      "Snacks",
      "Household",
      "Personal Care",
      "Pet Supplies",
    ),
    products: bestSellers,
    featureFirst: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Ten categories plus `All` on a 1240px band. The row scrolls horizontally with the scrollbar hidden by `.no-scrollbar` — drag it sideways. Nothing wraps and nothing is dropped, which is the rule `DESIGN.md` sets for rails.",
      },
    },
  },
};

/** Two products only — the grid does not stretch them. */
export const FewProducts: Story = {
  args: {
    title: "Back In Stock",
    tabs: [],
    products: bestSellers.slice(0, 2),
    featureFirst: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`grid-cols-6` keeps its track width, so two cards sit at normal size on the left with four empty columns beside them rather than stretching across the band.",
      },
    },
  },
};
