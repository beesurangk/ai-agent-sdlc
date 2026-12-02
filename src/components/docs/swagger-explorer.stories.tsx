import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SwaggerExplorer } from "@/components/docs/swagger-explorer";

const meta = {
  title: "Docs/SwaggerExplorer",
  component: SwaggerExplorer,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The client leaf on \`/docs\` that mounts Swagger UI over \`/api/openapi.json\`.

## Why a CDN build and not a dependency

\`swagger-ui-react\` would bring its own stylesheet through two different CSS
pipelines — \`@tailwindcss/turbopack\` for the app and \`@tailwindcss/vite\` for
Storybook — so the exception would have to be wired twice. The pinned
\`swagger-ui-dist\` build loads at runtime instead, which keeps the dependency
list at four packages and the bundle free of a renderer only one developer
page uses.

The cost is a network dependency, which is why the component has an explicit
failure state rather than a spinner that never resolves.

## It must never throw

Storybook's vitest run loads every story in a headless browser and fails on a
render error. A blocked CDN therefore resolves to \`failed\`, which renders a
panel pointing at the raw spec URL — the contract is still readable without the
renderer.

## Scope

The smallest possible client boundary: the rest of \`/docs\` is a server
component. Assets are injected once and tagged \`data-swagger-asset\`, so
remounting does not add duplicate \`<script>\` tags.
`,
      },
    },
  },
  argTypes: {
    specUrl: {
      description:
        "The OpenAPI document Swagger UI reads. Defaults to the route this project serves.",
      control: "text",
      table: { defaultValue: { summary: "/api/openapi.json" } },
    },
  },
} satisfies Meta<typeof SwaggerExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: `
Pointed at \`/api/openapi.json\`. Storybook does not serve that route, so this
story demonstrates the loading and failure paths rather than a rendered spec —
which is the behaviour worth testing: it renders, and it does not throw.
`,
      },
    },
  },
};

export const UnreachableSpec: Story = {
  args: { specUrl: "/does-not-exist.json" },
  parameters: {
    docs: {
      description: {
        story: `
A spec URL that cannot resolve. Swagger UI still mounts and reports the fetch
failure itself; the component's own fallback covers the case where the renderer
never loads at all.
`,
      },
    },
  },
};
