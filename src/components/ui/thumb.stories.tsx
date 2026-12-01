import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Thumb } from "@/components/ui/thumb";

const meta = {
  title: "Primitives/Thumb",
  component: Thumb,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The image placeholder. A \`{colors.surface}\` tile with \`{rounded.lg}\` corners
that centres one emoji glyph.

## Why an emoji

There is no real product photography in this project yet, and \`DESIGN.md\`
records that as a deliberate state rather than an oversight: every product
"image" in the storefront is an emoji on a grey tile. Doing it with one shared
component means the day real images arrive, the swap happens in a single file
and every card, gallery and rail inherits it.

## Sizing is the caller's job

\`Thumb\` has **no intrinsic size**. It sets colour, radius and centring, then
takes a \`className\` for everything dimensional. This is why the same component
can be a square card image (\`aspect-square w-full\`) and a small inline tile
without any variant prop:

- \`ProductCard\` passes \`mb-3 aspect-square w-full\`
- A compact rail could pass \`h-16 w-16\`

The glyph itself is locked at \`text-4xl\` with \`select-none\`, so it does not
scale with the tile. A much larger tile will show a small emoji floating in grey
— that is the known limit of the placeholder approach.

## Accessibility

The glyph carries \`aria-hidden\`, so the tile contributes nothing to the
accessibility tree. That is correct for decoration, but it means **the caller
must supply the name**. \`ProductCard\` does this by wrapping the thumb in a
\`<Link aria-label={product.name}>\`. A \`Thumb\` used on its own with no labelled
ancestor is invisible to screen readers.
        `,
      },
    },
  },
  argTypes: {
    emoji: {
      description:
        "The glyph to centre in the tile. Any single emoji; the component does not validate or constrain it.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    className: {
      description:
        "Tailwind classes merged after the base styles — this is where width, height and aspect ratio come from. Appended last, so it can also override the background or radius.",
      control: "text",
      table: { defaultValue: { summary: '""' }, type: { summary: "string" } },
    },
  },
} satisfies Meta<typeof Thumb>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A square tile at card size — exactly how `ProductCard` renders it. */
export const Default: Story = {
  args: { emoji: "🥬", className: "aspect-square w-40" },
};

/** Small and fixed-size, the shape a dense rail or cart line item would use. */
export const Compact: Story = {
  args: { emoji: "🧃", className: "h-16 w-16" },
  parameters: {
    docs: {
      description: {
        story:
          "At 64px the `text-4xl` glyph nearly fills the tile. This is about the smallest size that still reads clearly.",
      },
    },
  },
};

/** Oversized, showing where the fixed glyph size stops working. */
export const Oversized: Story = {
  args: { emoji: "🍓", className: "h-64 w-64" },
  parameters: {
    docs: {
      description: {
        story:
          "The glyph stays at `text-4xl` while the tile grows, leaving a lot of empty surface. For hero-scale imagery `ProductGallery` renders its own `120px` glyph instead of reusing `Thumb`.",
      },
    },
  },
};

/** The catalogue's glyph set on one sheet. */
export const Gallery: Story = {
  args: { emoji: "🥬" },
  render: () => (
    <div className="grid grid-cols-6 gap-3">
      {["🥬", "🧃", "🍓", "🥛", "🍞", "🥚", "🧀", "🍎", "🥕", "🍇", "🥦", "🍊"].map(
        (emoji) => (
          <Thumb key={emoji} emoji={emoji} className="h-20 w-20" />
        ),
      )}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Rendering the set together is the quickest way to spot a glyph that sits off-centre or renders at a different weight on a given platform.",
      },
    },
  },
};
