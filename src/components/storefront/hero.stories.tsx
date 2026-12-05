import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Hero } from "@/components/storefront/hero";
import { storefrontFixture } from "@/lib/fixtures";

const meta = {
  title: "Storefront/Hero",
  component: Hero,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The first band on the storefront: a wide promotional slide beside a narrower
sale panel.

## Layout

\`grid lg:grid-cols-[1.75fr_1fr]\` inside the shared \`max-w-[1240px]\` page
gutter. Below \`lg\` the two panels stack full width — the side promo drops under
the main slide rather than shrinking, because at tablet width a 1fr column
would leave no room for its heading.

Both panels set \`min-h\` rather than a fixed height (\`220px\` rising to \`260px\`
for the main slide, \`200px\` for the promo), so longer copy grows the band
instead of clipping.

## The two panels differ on purpose

| | Main slide | Side promo |
| --- | --- | --- |
| Background | \`#dbe3e7\` — a hard-coded cool grey | \`bg-brand\` amber |
| Heading | \`h1\`, up to 26px | \`h2\`, 20px |
| Button hover | white → amber | white → ink |

The amber panel is the loudest surface on the page, which is why its button
inverts to ink on hover instead of to amber — there would be no contrast left.

## Token debt

\`#dbe3e7\` is written **inline as a hex literal**, not as a token. It is the
only colour on the storefront that does not come from the \`@theme\` block in
\`globals.css\`, so it is invisible to \`/design\` and to \`design-tokens.ts\`. If
the palette is ever re-themed, this panel will not follow. Promoting it to
something like \`--color-promo\` is the fix.

## Decoration

The oversized emoji in each panel (\`🧃\` at up to 160px, \`🥡\` at 120px) is
absolutely positioned, \`pointer-events-none\` and \`aria-hidden\` — it is
wallpaper, and it deliberately bleeds past the panel edge
(\`-right-2\`, \`-bottom-4\`) so the rounded container crops it.

## The carousel that isn't

Two dots sit bottom-right of the main slide, the second one widened to suggest
an active page. **There is no carousel** — no state, no second slide, no
controls. The dots are a static hint at a feature that was never built.

## Data

Both panels are props now. The copy used to be hard-coded markup; it lives in
the \`promotions\` table and reaches the band through
\`GET /api/promotions\` — or, on the server-rendered page, through the same
query the route handler calls. Headlines carry their own \`\\n\`, because the
copy is two lines by design.
        `,
      },
    },
  },
  args: {
    main: storefrontFixture.hero,
    side: storefrontFixture.heroSide,
  },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The band as it ships. */
export const Default: Story = {};

/** Narrow viewport: the grid collapses and the promo stacks underneath. */
export const Stacked: Story = {
  globals: { viewport: { value: "mobile1" } },
  parameters: {
    docs: {
      description: {
        story:
          "Below the `lg` breakpoint both panels go full width. Note the main slide's copy is capped at `max-w-[58%]` regardless, so the emoji always keeps its half of the panel.",
      },
    },
  },
};
