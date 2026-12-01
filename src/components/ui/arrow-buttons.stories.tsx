import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowButtons } from "@/components/ui/arrow-buttons";

const meta = {
  title: "Primitives/ArrowButtons",
  component: ArrowButtons,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The paired previous / next control that sits at the right edge of a section
header. Two \`28px\` circles: *previous* is quiet (hairline border, muted glyph),
*next* is filled with \`{colors.primary}\`.

## Why the two halves differ

The asymmetry is intentional and carries meaning: **forward is the expected
move**. A rail opens at its first item, so "previous" is usually a no-op — it
gets the quiet treatment, while "next" takes the only amber fill in the header
row. This matches the storefront's rule that amber marks interactive
affordances and nothing else.

## It is currently decorative

\`ArrowButtons\` takes **no props and wires up no handlers**. The buttons render,
hover and focus, but clicking them does nothing — scrolling a rail is done by
dragging or swiping the \`overflow-x-auto\` container directly.

That is consistent with how this codebase handles rails: \`DESIGN.md\` states
that horizontal rails collapse by scrolling, never by wrapping or hiding items,
so the arrows are an affordance hint rather than the mechanism. Wiring them up
means adding a ref to the scroll container and lifting it through
\`SectionHeader\`, which is listed as an open gap rather than done work.

## Accessibility

Both buttons carry \`aria-label\` ("Previous" / "Next") so the glyphs \`‹\` and
\`›\` are never read aloud as punctuation. They are real \`<button>\` elements and
reachable by keyboard — but since they do nothing, a keyboard user lands on two
dead stops. Hiding them from the tab order until they work would be the honest
fix.

## Responsive behaviour

Callers hide the pair below the \`sm\` breakpoint (\`hidden sm:block\` in
\`SectionHeader\`), because touch users scroll the rail directly and the control
would only eat header width.
        `,
      },
    },
  },
} satisfies Meta<typeof ArrowButtons>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The only state the component has. */
export const Default: Story = {};

/** On the grey surface, to check the white "next" glyph and hairline border. */
export const OnSurface: Story = {
  render: () => (
    <div className="rounded-lg bg-surface p-6">
      <ArrowButtons />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`--color-line` is a near-white hairline, so the quiet button's border almost vanishes against `--color-surface`. Worth knowing before placing this control on anything other than white.",
      },
    },
  },
};

/** In position: pushed to the right of a header row, as callers use it. */
export const InHeaderRow: Story = {
  render: () => (
    <div className="flex w-[520px] items-center gap-5">
      <h2 className="text-xl font-bold tracking-tight text-ink">
        Top Saver Today
      </h2>
      <div className="ml-auto">
        <ArrowButtons />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The real context. `ml-auto` on the wrapper is what pins the pair right; `ArrowButtons` itself has no opinion about placement.",
      },
    },
  },
};
