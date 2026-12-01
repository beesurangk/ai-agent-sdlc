import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProductInfoTabs } from "@/components/product/product-info-tabs";
import { topSavers } from "@/lib/data";

const product = topSavers[0];

const meta = {
  title: "Product/ProductInfoTabs",
  component: ProductInfoTabs,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The lower half of the product page: Description, Additional Info and Reviews
inside a hairline-bordered panel.

## These tabs actually work

Unlike \`TabbedProducts\`, where the tabs are decorative, this component really
switches content. Three conditional blocks keyed off \`active\`, one rendered at
a time.

Tab labels come from \`productTabs\` in \`data.ts\`, and the Reviews tab appends
the live count: \`Reviews (${"{product.reviews}"})\`.

## What each panel holds

**Description** — a sentence assembled from the product record (name, brand,
sold, stock) followed by \`productDetail.highlights\` as a diamond-bulleted list.
The prose is a template, so every product reads identically apart from the
substituted values.

**Additional Info** — \`productDetail.specs\` as a two-column \`<dl>\`. Each row is
a \`flex justify-between\` with a hairline underneath and \`last:border-b-0\`, so
the list never ends on a stray rule.

**Reviews** — a rating summary on \`{colors.surface}\`, then the review list.

## The reviews are hard-coded

Two reviews ("Nattaya S.", "Pichai W.") are written **inline in the component**,
not in \`data.ts\`. Every product on the site shows the same two, and the count
in the tab label will not match the two entries below it.

This is the component's main piece of debt: review content belongs in the data
layer like everything else. The summary block above it *is* data-driven, which
makes the mismatch more visible, not less.

## Shared state, single file

\`"use client"\` for one \`useState\`. The panel bodies are plain JSX in the same
file rather than three child components — at 125 lines that is still readable,
but a fourth tab is the point to split.

## Accessibility

\`role="tablist"\`, \`role="tab"\` and \`aria-selected\` are all present and
correct. Missing: \`role="tabpanel"\`, \`aria-controls\` and \`id\` pairing, so
assistive tech cannot associate a tab with the content it reveals. Keyboard
arrow-key navigation between tabs is also not implemented — Tab moves through
them one at a time.

The tab row scrolls horizontally (\`no-scrollbar overflow-x-auto\`) rather than
wrapping, same as every rail in the project.
        `,
      },
    },
  },
  argTypes: {
    product: {
      description:
        "Drives the Description prose, the review count in the tab label, and the rating summary. The spec table and highlights come from the shared `productDetail`, not from this prop.",
      control: false,
      table: { type: { summary: "Product" } },
    },
  },
} satisfies Meta<typeof ProductInfoTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens on Description. Click through all three tabs. */
export const Default: Story = {
  args: { product },
};

/** A product with a low review count, to show the tab label updating. */
export const FewReviews: Story = {
  args: { product: { ...product, reviews: 3, rating: 3 } },
  parameters: {
    docs: {
      description: {
        story:
          'The tab reads "Reviews (3)" and the summary shows three filled stars — but the two hard-coded reviews below are unchanged and both still show five stars. This is the clearest view of the data mismatch described above.',
      },
    },
  },
};

/** Narrow viewport: the tab row scrolls. */
export const Mobile: Story = {
  args: { product },
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "Three tabs plus a review count overflow a phone width. Drag the row sideways — the scrollbar is hidden by `.no-scrollbar`, which is why there is no visual cue that it scrolls.",
      },
    },
  },
};
