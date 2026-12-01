import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Stars } from "@/components/ui/stars";

const meta = {
  title: "Primitives/Stars",
  component: Stars,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A five-glyph rating display. Always renders five stars: the first \`value\` are
filled in \`{colors.primary}\` (the amber \`--color-brand\`), the remainder in
\`{colors.hairline}\` so the track stays visible at a glance.

## Why it looks like this

The rating is **decorative repetition, not an interactive control**. Users scan
it; they never set it. So it renders as a single \`<span>\` of text glyphs rather
than five buttons or five SVGs — cheapest possible markup for something that
appears on all 16 product cards at once.

At \`11px\` with \`leading-none tracking-tight\` it sits on one line inside a card
row next to the review count, without pushing the card's vertical rhythm.

## Colour contract

Amber is the storefront's interactive-affordance colour everywhere else, and
this is the deliberate exception — a filled star reads as "earned", not
"clickable". It never uses \`{colors.sale}\` (red), which this codebase reserves
strictly for price and discount.

## Where it is used

- \`ProductCard\` — under the product name, paired with the review count
- \`ProductInfoTabs\` — the Reviews tab summary and each individual review

## Accessibility gap

The glyphs are plain text with no \`aria-label\` or \`role="img"\`, so a screen
reader announces ten raw star characters with no rating value. In \`ProductCard\`
the adjacent review count is the only spoken context. Giving the wrapper
\`role="img"\` and an \`aria-label\` carrying the numeric value would fix it without
changing a pixel.
        `,
      },
    },
  },
  argTypes: {
    value: {
      description:
        "How many of the five stars are filled. Expects an integer 0–5; values outside that range are not clamped.",
      control: { type: "range", min: 0, max: 5, step: 1 },
      table: { defaultValue: { summary: "5" }, type: { summary: "number" } },
    },
  },
} satisfies Meta<typeof Stars>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The default. Every star filled — what most catalogue products show. */
export const Default: Story = {
  args: { value: 5 },
};

/** A four-star rating: the fifth glyph drops to the hairline colour. */
export const Four: Story = {
  args: { value: 4 },
  parameters: {
    docs: {
      description: {
        story:
          "The most common non-perfect rating in `data.ts`. Note the unfilled glyph stays in place rather than disappearing, so ratings never change the row's width.",
      },
    },
  },
};

/** Worst case: nothing filled, the full hairline track shows. */
export const Empty: Story = {
  args: { value: 0 },
  parameters: {
    docs: {
      description: {
        story:
          "No product in the mock catalogue rates this low, but it proves the track renders at full width when empty.",
      },
    },
  },
};

/** Every supported value side by side, for checking the colour step. */
export const AllValues: Story = {
  args: { value: 5 },
  render: () => (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3, 4, 5].map((value) => (
        <div key={value} className="flex items-center gap-3">
          <span className="w-4 text-[10px] text-muted tabular-nums">
            {value}
          </span>
          <Stars value={value} />
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The full scale in one specimen. Useful when checking that `--color-brand` and `--color-line` stay distinguishable after a token change.",
      },
    },
  },
};
