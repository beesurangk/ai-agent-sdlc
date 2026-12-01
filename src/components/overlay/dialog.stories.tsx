import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Dialog,
  DialogPrimaryAction,
  DialogSecondaryAction,
} from "@/components/overlay/dialog";

const meta = {
  title: "Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
The only overlay in the project. Everything modal goes through it — adding to
cart, confirming a removal, and any future form.

## Its behaviour is part of the spec

\`DESIGN.md\` documents the interaction contract, not just the appearance, so
these are requirements rather than implementation details:

- **Escape closes.** A \`keydown\` listener on \`document\` calls \`onClose\`.
- **Scrim click closes.** The scrim is a real \`<button>\` with
  \`aria-label="Close dialog"\` and \`tabIndex={-1}\`, so a pointer can hit it
  without it appearing in the tab order.
- **Focus is trapped.** Tab and Shift+Tab wrap around the panel's focusable
  children.
- **Focus is restored.** The element that was active before opening is stored
  in a ref and refocused on unmount.
- **Body scroll locks.** \`document.body.style.overflow\` is set to \`hidden\` and
  the previous value put back on close.

Because of this, hand-rolling a modal anywhere else is a spec violation, not a
style preference.

## The only documented focus ring

\`Dialog\` is the single component in the codebase with an explicit
\`focus-visible\` treatment — \`outline-2 outline-offset-2\` in amber on the close
button and quiet action, in ink on the primary action. Everywhere else the
browser default stands.

## Sizes and tone

| \`size\` | Max width | Intended for |
| --- | --- | --- |
| \`sm\` | \`max-w-sm\` | confirmations |
| \`md\` | \`max-w-md\` | the default |
| \`lg\` | \`max-w-xl\` | forms |

\`tone="danger"\` swaps the icon to ⚠️ on a red-tinted circle and turns the
title \`{colors.sale}\`. The red is load-bearing here: this is the third and last
sanctioned use of sale red outside a price.

## Composition

Actions are not props. The footer takes \`ReactNode\`, and callers compose
\`DialogSecondaryAction\` then \`DialogPrimaryAction\` into it — **primary last**,
so it lands rightmost under \`justify-end\`. The \`children\` slot sits between the
description and the footer for anything richer than a sentence.

## Known limits

- **No portal.** The panel renders inline at \`fixed inset-0 z-50\`. It works
  because nothing in the app creates a stacking context above it, but a
  \`transform\` on an ancestor would trap it.
- **No animation.** It appears and disappears instantly; \`open={false}\`
  returns \`null\`.
- **The focus trap reads the DOM once per keypress** via
  \`querySelectorAll\`, so content that changes focusability mid-interaction is
  handled correctly but not cheaply.
        `,
      },
    },
  },
  argTypes: {
    open: {
      description:
        "Controlled visibility. When false the component returns `null` — nothing renders and no listeners are attached.",
      control: "boolean",
      table: { type: { summary: "boolean" } },
    },
    onClose: {
      description:
        "Called by Escape, the scrim, and the ✕ button. The dialog never closes itself — the caller owns the state.",
      control: false,
      table: { type: { summary: "() => void" } },
    },
    title: {
      description: "Required. Rendered as the `h2` and wired to `aria-labelledby`.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    description: {
      description:
        "Optional supporting line. When present it is wired to `aria-describedby`; when absent that attribute is omitted entirely.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    size: {
      description: "`sm` = confirmation, `md` = default, `lg` = forms.",
      control: "radio",
      options: ["sm", "md", "lg"],
      table: { defaultValue: { summary: '"md"' } },
    },
    tone: {
      description:
        "`danger` tints the icon circle and the title for destructive confirmations.",
      control: "radio",
      options: ["default", "danger"],
      table: { defaultValue: { summary: '"default"' } },
    },
    footer: {
      description:
        "Action row, bottom-right. Compose `DialogSecondaryAction` before `DialogPrimaryAction` so the primary lands rightmost.",
      control: false,
      table: { type: { summary: "ReactNode" } },
    },
    children: {
      description: "Extra content between the description and the footer.",
      control: false,
      table: { type: { summary: "ReactNode" } },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Opens the dialog from a real trigger, so focus restore can be observed:
 * close it and the button below regains focus.
 */
function Trigger({
  label,
  ...dialogProps
}: Omit<React.ComponentProps<typeof Dialog>, "open" | "onClose"> & {
  label: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
      >
        {label}
      </button>
      <Dialog {...dialogProps} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** The add-to-cart confirmation, the dialog users actually meet. */
export const Default: Story = {
  args: {
    open: true,
    onClose: () => {},
    title: "Added to your cart",
    description: "2 × Fresh Orange Juice 1L — $7.98.",
    size: "md",
    tone: "default",
  },
  render: (args) => (
    <Dialog
      {...args}
      footer={
        <>
          <DialogSecondaryAction>Keep Shopping</DialogSecondaryAction>
          <DialogPrimaryAction>View Cart</DialogPrimaryAction>
        </>
      }
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Pinned open so the controls panel can drive it. Press Escape and nothing happens — `onClose` is a no-op in this story. Use **Interactive** below to exercise the real close paths.",
      },
    },
  },
};

/** Destructive confirmation: `tone="danger"` at `size="sm"`. */
export const Danger: Story = {
  args: {
    open: true,
    onClose: () => {},
    title: "Remove this item?",
    description:
      "Fresh Orange Juice 1L will be removed from your cart. This cannot be undone.",
    size: "sm",
    tone: "danger",
  },
  render: (args) => (
    <Dialog
      {...args}
      footer={
        <>
          <DialogSecondaryAction>Cancel</DialogSecondaryAction>
          <DialogPrimaryAction tone="danger">Remove</DialogPrimaryAction>
        </>
      }
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Note the primary action takes `tone=\"danger\"` separately from the dialog — the panel's tone and the button's tone are independent props, so a danger dialog can still end in a neutral action.",
      },
    },
  },
};

/** No description and no footer — the minimum the component accepts. */
export const TitleOnly: Story = {
  args: {
    open: true,
    onClose: () => {},
    title: "Saved",
    size: "sm",
  },
  parameters: {
    docs: {
      description: {
        story:
          "With `description` omitted, `aria-describedby` is dropped rather than pointed at an empty node. The footer's top border disappears with it, so the panel closes up to just the header row.",
      },
    },
  },
};

/** `size="lg"`, the width intended for forms. */
export const LargeWithContent: Story = {
  args: {
    open: true,
    onClose: () => {},
    title: "Delivery details",
    description: "Tell us where this order should go.",
    size: "lg",
  },
  render: (args) => (
    <Dialog
      {...args}
      footer={
        <>
          <DialogSecondaryAction>Cancel</DialogSecondaryAction>
          <DialogPrimaryAction>Save address</DialogPrimaryAction>
        </>
      }
    >
      <div className="space-y-2">
        <input
          aria-label="Street"
          placeholder="Street"
          className="w-full rounded-md border border-line px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
        />
        <input
          aria-label="City"
          placeholder="City"
          className="w-full rounded-md border border-line px-3 py-2 text-[11px] outline-none placeholder:text-muted focus:border-brand"
        />
      </div>
    </Dialog>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The `children` slot in use. Tab through it to see the focus trap wrap: the last footer button hands focus back to the ✕ at the top.",
      },
    },
  },
};

/** Open it yourself, and check Escape, scrim click and focus restore. */
export const Interactive: Story = {
  args: {
    open: false,
    onClose: () => {},
    title: "Added to your cart",
  },
  render: () => (
    <Trigger
      label="Add To Cart"
      title="Added to your cart"
      description="1 × Fresh Orange Juice 1L — $3.99."
      size="md"
      footer={
        <>
          <DialogSecondaryAction>Keep Shopping</DialogSecondaryAction>
          <DialogPrimaryAction>View Cart</DialogPrimaryAction>
        </>
      }
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The only story wired to real state, so all five spec behaviours are testable: Escape, scrim click, ✕, the focus trap, and focus returning to the trigger button after close. Scroll the docs page while it is open to confirm the body lock.",
      },
    },
  },
};
