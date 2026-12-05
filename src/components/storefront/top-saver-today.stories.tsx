import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { storefrontFixture } from "@/lib/fixtures";
import { TopSaverToday } from "@/components/storefront/top-saver-today";

const meta = {
  title: "Storefront/TopSaverToday",
  component: TopSaverToday,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The deals band: four product cards beside a newsletter sign-up panel, under a
header carrying a countdown pill.

## Layout

\`grid lg:grid-cols-[3fr_1fr]\` — cards take three quarters, the sign-up card
one. The cards themselves are \`grid-cols-2\` on mobile rising to
\`sm:grid-cols-4\`, and below \`lg\` the newsletter panel drops beneath them at
full width.

## Three parts in one file

\`top-saver-today.tsx\` defines two private components alongside the exported
band:

- **\`CountdownPill\`** — passed into \`SectionHeader\`'s children slot. Red
  background with three white-tinted number chips.
- **\`NewsletterCard\`** — the \`bg-brand-soft\` panel on the right.

Neither is exported, because neither is reused. That is the convention here:
keep a part private until a second caller needs it, then promote it to
\`ui.tsx\`.

## The countdown does not count

\`["08", "45", "32"]\` is a literal array. There is no timer, no \`useState\`, no
interval — the clock reads the same on every render and after every reload.
Making it real means a client component and a hydration-safe initial value,
which is why it was left static.

This is also one of the two places \`{colors.sale}\` red appears outside a price.
Urgency is close enough to discount in meaning that the band gets the
exception.

## The featured card

\`featured={i === 0}\` — the first of the four cards carries the stepper and Add
To Cart footer and sits permanently raised. Same one-per-rail pattern as every
other band.

## The newsletter form does nothing

Three inputs (email, password, confirm) and a submit button, with correct
\`sr-only\` labels and \`id\`/\`htmlFor\` wiring — but **no \`onSubmit\`, no
validation and no action**. Submitting reloads the page. It is a layout
specimen, not a working form.

Asking for a password twice inside a storefront promo panel is also a questionable
pattern worth revisiting: sign-up usually belongs on its own route, not in a
band between product rails.
        `,
      },
    },
  },
  args: { products: storefrontFixture.topSavers },
} satisfies Meta<typeof TopSaverToday>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The complete band. */
export const Default: Story = {};

/** Stacked: cards two-up, newsletter below. */
export const Mobile: Story = {
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "The newsletter panel going full width under the cards is the main thing to check here — at `p-6` with centred text it gets very tall on a narrow screen.",
      },
    },
  },
};
