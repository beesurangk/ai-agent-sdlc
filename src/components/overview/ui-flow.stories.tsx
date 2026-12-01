import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { UiFlow } from "@/components/overview/ui-flow";

const meta = {
  title: "Overview/UiFlow",
  component: UiFlow,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The interactive route graph that fills \`/overview\`: a React Flow canvas with a
legend and an inspector beside it.

## Where the graph comes from

\`src/lib/site-map.ts\`, which is **written by hand and cites its sources**. Each
edge carries an \`origins\` array of \`file:line\` strings pointing at the exact
link that creates it.

That is a deliberate choice over generating the map. Next.js can list the
routes it builds, but it cannot tell you that \`SiteHeader\`'s logo is an
\`<a href="#">\`, or that \`/design\` has no inbound link from anywhere. Those are
the two facts this page exists to show, and only reading the source finds them.

The cost is that the map goes stale if a link changes and nobody updates it.
The \`file:line\` citations are there so it can be re-checked rather than
trusted.

## What the canvas encodes

| Line | Meaning |
| --- | --- |
| solid amber, animated | a working link between two routes |
| solid grey arc | a route linking back to itself |
| dashed hairline | \`href="#"\` — renders, navigates nowhere |

Dead links leave a node's **left** handle and enter the placeholder's
**right**, so they never cross the working routes running top to bottom.

## The self-loop needed a custom edge

Related Products on \`/product/[id]\` links to other product pages — the same
route pointing at itself. React Flow's built-in edge types collapse to nothing
when source and target match, so \`SelfLoopEdge\` draws a cubic arc by hand.

## The inspector

Clicking an edge puts its \`origins\` in the right-hand panel. This is the part
that makes the page useful beyond a picture: "9 dead links" is a claim, and the
panel lists the nine files and lines behind it.

## State

One \`useState\` for the selected edge. Node positions come from \`site-map.ts\`
and are **not** lifted into state, so dragging a node moves it for the session
and a reload puts it back. Nothing persists — there is no storage anywhere in
this project.

## Why it is a client component

React Flow measures the DOM and handles pointer events, so the canvas cannot
render on the server. It is the largest client component in the project by
some margin; \`/overview\`'s page shell, header and route table all stay on the
server around it.
        `,
      },
    },
  },
  argTypes: {
    currentPath: {
      description:
        'Which route gets the amber border and the "You" badge. Matched against each node\'s `path`; pass something unmatched to highlight nothing.',
      control: "text",
      table: {
        defaultValue: { summary: '"/overview"' },
        type: { summary: "string" },
      },
    },
  },
} satisfies Meta<typeof UiFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As `/overview` renders it. Click an edge to see its source lines. */
export const Default: Story = {
  args: { currentPath: "/overview" },
};

/** Highlighting the storefront instead. */
export const FromStorefront: Story = {
  args: { currentPath: "/" },
  parameters: {
    docs: {
      description: {
        story:
          "The same graph with the badge moved. Useful for checking that a node with inbound *and* outbound edges still reads clearly when highlighted.",
      },
    },
  },
};

/** Nothing highlighted — the graph's resting state. */
export const NoCurrentPage: Story = {
  args: { currentPath: "" },
  parameters: {
    docs: {
      description: {
        story:
          "No node matches, so every box takes the default hairline border. This is the view to check when judging whether the amber highlight is doing enough work.",
      },
    },
  },
};
