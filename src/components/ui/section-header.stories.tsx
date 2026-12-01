import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SectionHeader } from "@/components/ui/section-header";

const meta = {
  title: "Primitives/SectionHeader",
  component: SectionHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The band heading every storefront section opens with: a title, a text link to
the fuller listing, an optional slot in the middle, and \`ArrowButtons\` pinned
right.

## The layout rule

One \`flex flex-wrap\` row with \`gap-x-5 gap-y-3\`. Everything flows left to
right in source order, then \`ml-auto\` on the arrows pushes them to the far
edge. That single \`ml-auto\` is what makes the \`children\` slot work: whatever
you pass lands right after the link and before the gap, with no positioning of
its own.

Wrapping is allowed by design. On a narrow viewport the row breaks and the
\`gap-y-3\` keeps the lines apart, rather than the title truncating.

## The children slot

The third slot exists for one real case: \`TopSaverToday\` passes a countdown
pill into it. Keeping it as \`children\` instead of a \`badge\` prop means a
section can put anything there — a filter, a count, a tag — without
\`SectionHeader\` growing a new prop each time.

## Type scale

\`text-xl\` rising to \`text-2xl\` at \`sm\` is the **largest type on the
storefront**. \`DESIGN.md\` caps the scale at 26px and notes that 10–12px
dominates everything else, which is why the link beside the title drops all the
way to \`text-xs\`. Don't introduce an intermediate size here.

## Known gap: the link goes nowhere

\`linkLabel\` renders an \`<a href="#">\`. There is no \`href\` prop, so every "All
Offers" link on the storefront is a dead anchor. Routing was out of scope for
the mock catalogue; adding an \`href\` prop is the obvious next change.
        `,
      },
    },
  },
  argTypes: {
    title: {
      description:
        "The section heading. Rendered as an `h2` — so the page must own the single `h1` itself.",
      control: "text",
      table: { type: { summary: "string" } },
    },
    linkLabel: {
      description:
        'Text of the secondary link beside the title. A "›" is appended automatically, so pass the words only.',
      control: "text",
      table: {
        defaultValue: { summary: '"All Offers"' },
        type: { summary: "string" },
      },
    },
    children: {
      description:
        "Optional slot rendered between the link and the arrows — used for the countdown pill on Top Saver Today.",
      control: false,
      table: { type: { summary: "ReactNode" } },
    },
  },
} satisfies Meta<typeof SectionHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Title plus the default link label. */
export const Default: Story = {
  args: { title: "Top Saver Today" },
};

/** A section pointing somewhere other than offers. */
export const CustomLinkLabel: Story = {
  args: { title: "Browse by Category", linkLabel: "All Categories" },
  parameters: {
    docs: {
      description: {
        story:
          "`BrowseByCategory` uses exactly this. The label is the only thing that changes between sections — the layout is fixed.",
      },
    },
  },
};

/** With the countdown pill in the children slot. */
export const WithBadge: Story = {
  args: { title: "Top Saver Today" },
  render: (args) => (
    <SectionHeader {...args}>
      <span className="flex items-center gap-1.5 rounded-sm bg-sale px-2 py-1 text-[10px] font-semibold text-white">
        <span aria-hidden>⏱</span> Expires in
        {["08", "45", "32"].map((unit) => (
          <span
            key={unit}
            className="rounded-[3px] bg-white/25 px-1 py-0.5 tabular-nums"
          >
            {unit}
          </span>
        ))}
      </span>
    </SectionHeader>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The pill is one of the few places `{colors.sale}` appears outside a price — justified because a countdown is urgency, which is the same signal discount red carries.",
      },
    },
  },
};

/** A long title, to show the row wrapping instead of truncating. */
export const LongTitle: Story = {
  args: {
    title: "Fresh Organic Vegetables Picked This Morning",
    linkLabel: "See the whole harvest",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Narrow the Storybook viewport to watch the row break across lines. Nothing clips — `flex-wrap` plus `gap-y-3` absorbs it.",
      },
    },
  },
};
