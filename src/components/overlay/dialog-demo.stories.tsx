import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DialogDemo } from "@/components/overlay/dialog-demo";

const meta = {
  title: "Overlay/DialogDemo",
  component: DialogDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Three trigger buttons that open the three \`Dialog\` configurations, side by
side. This is the specimen mounted on the \`/design\` page.

## It is a specimen, not a product component

\`DialogDemo\` never appears in the storefront. It exists so the living design
system has something interactive to show for an overlay — a \`Dialog\` cannot be
rendered flat on a page like a card or a button can, because it is
\`fixed inset-0\` and would cover the gallery.

That makes it the one component in \`src/components/\` with no place in the app,
which is worth knowing before treating it as a pattern to copy.

## The variant switch

A single piece of state does the work:

\`\`\`tsx
const [open, setOpen] = useState<Variant | null>(null);
\`\`\`

\`Variant\` is \`"default" | "danger" | "form"\`. All three dialogs stay mounted
and each is gated on \`open === "…"\`, so only one can ever be open — a
null-or-one-of state rather than three booleans. Worth copying wherever a
component owns several mutually exclusive overlays.

## What each trigger shows

| Button | Dialog |
| --- | --- |
| **Added to cart** | \`size="md"\`, default tone, two actions |
| **Danger** | \`size="sm"\`, \`tone="danger"\`, red primary |
| **Form (lg)** | \`size="lg"\` with two inputs in the children slot |

The trigger buttons themselves double as the project's button specimens:
amber \`button-primary\`, then two \`button-quiet\` variants whose hover colour
differs — one to \`{colors.sale}\` for the destructive path, one to ink.

## Overlap with Overlay/Dialog

The \`Dialog\` stories cover the same three configurations with controls and
per-story notes. This one exists to mirror what \`/design\` renders, so a change
to the design page can be checked here.
        `,
      },
    },
  },
} satisfies Meta<typeof DialogDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** All three triggers. Open each in turn. */
export const Default: Story = {};
