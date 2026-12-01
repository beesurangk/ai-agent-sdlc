import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ReactFlow, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { PageNode, type PageNodeData } from "@/components/overview/page-node";

const nodeTypes = { page: PageNode };

/**
 * `PageNode` reads layout and handle context from React Flow, so it cannot be
 * rendered bare — every story mounts it inside a single-node canvas.
 */
function Canvas({ data }: { data: PageNodeData }) {
  const nodes: Node<PageNodeData>[] = [
    { id: data.nodeId, type: "page", position: { x: 0, y: 0 }, data },
  ];
  return (
    <div className="h-[480px] w-[440px] rounded-lg border border-line bg-surface">
      <ReactFlow
        nodes={nodes}
        edges={[]}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.08 }}
        nodesDraggable={false}
        nodesConnectable={false}
        panOnDrag={false}
        zoomOnScroll={false}
      />
    </div>
  );
}

const meta: Meta = {
  title: "Overview/PageNode",
  component: PageNode,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
One box on the \`/overview\` canvas: browser chrome, a live thumbnail of the
page, and a caption.

## The thumbnail is the real page

Not a wireframe and not a screenshot — \`PageFrame\` mounts the same component
the route renders, at full desktop width, and scales it down with a CSS
transform. \`/\` really is \`SiteHeader\` + \`StorefrontBands\`; \`/product/[id]\`
really is \`ProductDetailBody\`.

That is why those three page bodies were lifted out of their routes into
\`StorefrontBands\`, \`ProductDetailBody\` and \`DesignSystemBody\`: the route and
the preview now render the same component, so the map cannot show a storefront
that no longer exists.

Two consequences worth knowing:

- **Scaling, not shrinking.** The frame renders at 1280px and transforms down.
  Narrowing the container instead would trip the responsive classes and show
  the mobile layout, which is not what a page thumbnail should be.
- **\`inert\` is load-bearing.** Each preview is a whole page, so one canvas has
  several copies of \`id="site-search"\` and of the newsletter form. The frame's
  inner tree is \`inert\` and \`aria-hidden\`, which takes all of it out of the
  tab order and the accessibility tree.

## \`/overview\` cannot show itself

Mounting \`UiFlow\` inside a \`UiFlow\` node recurses forever, so
\`OverviewPreview\` is the one hand-drawn thumbnail: the real header and page
furniture with an SVG sketch where the canvas would be.

## Five handles

\`\`\`
top-in      target   the forward link arrives
bottom-out  source   the forward link leaves      (35% across)
bottom-in   target   a self-loop returns          (65% across)
left-out    source   dead links leave
right-in    target   back-links and dead links arrive
right-out   source   back-links leave
\`\`\`

Splitting them this way is what keeps the edge labels apart. An earlier version
ran every edge bottom-to-top, and the forward and back labels landed on top of
each other.

## States

| State | Treatment |
| --- | --- |
| default | hairline border, \`shadow-raised\` |
| \`current\` | \`border-brand\`, \`shadow-card-hover\`, a "You" badge |
| \`kind: "placeholder"\` | dashed border, muted path |
        `,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/** The storefront, rendered live and scaled into the frame. */
export const Storefront: Story = {
  render: () => (
    <Canvas
      data={{
        nodeId: "home",
        path: "/",
        label: "Storefront",
        kind: "static",
        pages: 1,
      }}
    />
  ),
};

/** A dynamic route. The thumbnail is the real product page for `ts-1`. */
export const ProductDetail: Story = {
  render: () => (
    <Canvas
      data={{
        nodeId: "product",
        path: "/product/[id]",
        label: "Product detail",
        kind: "dynamic",
        pages: 16,
      }}
    />
  ),
};

/** The page the viewer is on: amber border, "You" badge, and no inbound link. */
export const Current: Story = {
  render: () => (
    <Canvas
      data={{
        nodeId: "overview",
        path: "/overview",
        label: "UI flow",
        kind: "static",
        pages: 1,
        orphan: true,
        current: true,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Also the hand-drawn preview, since this is the node that cannot render itself.",
      },
    },
  },
};

/** The `href="#"` box: dashed border, and not a page at all. */
export const Placeholder: Story = {
  render: () => (
    <Canvas
      data={{
        nodeId: "nowhere",
        path: 'href="#"',
        label: "No destination",
        kind: "placeholder",
        pages: 0,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "The dashed border is the only one in the project — everywhere else a hairline is solid. It marks the box as not-a-route rather than a route in some other state.",
      },
    },
  },
};
