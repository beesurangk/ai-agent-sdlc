import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ApiDocsBody } from "@/components/docs/api-docs-body";
import { specTotals } from "@/lib/openapi";

const totals = specTotals();

const meta = {
  title: "Docs/ApiDocsBody",
  component: ApiDocsBody,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
The whole of \`/docs\`: the API contract for the storefront, rendered from
\`src/lib/openapi.ts\`.

## Why the spec is a module and not a YAML file

One document, three consumers. \`/api/openapi.json\` serves it to tooling, this
page renders it, and \`listEndpoints\`/\`specTotals\` derive the summary strip from
it. A checked-in \`openapi.yaml\` would need a parser in the app and would drift
from the TypeScript the rest of the project is written in; a module is
type-checked by \`npm run build\` like everything else.

## The contract was designed backwards from the pages

Every operation exists because something rendered needs it, and says so in
\`x-ui-origin\` — the same discipline \`src/lib/site-map.ts\` applies to links.
That is what makes the spec reviewable: a reader can check
\`POST /api/cart/items\` against \`product-purchase.tsx:57\` and see the button it
is for.

It also means the spec records the storefront's three open gaps as API surface:

- the cart badge \`3\` and total \`$2,690.50\` are literals, so \`GET /api/cart\`
  specifies \`itemCount\` and \`total\` as the two fields the header must read;
- the 14 product tabs filter nothing because \`Product\` has no category, so
  \`category\` is a **required** field on the \`Product\` schema here;
- there are no error or empty states anywhere, so every failure is an RFC 9457
  \`Problem\` rather than the framework's unstyled 404.

## Built vs designed

${totals.implemented} of ${totals.operations} operations are implemented. Each
row carries a **Built** or **Designed** badge from \`x-implemented\`, because a
page of endpoint documentation that does not say which endpoints answer is
worse than no page — it reads as a promise.

## Two readings of one document

The server-rendered table carries the two things Swagger UI has no slot for:
implementation status and the component that needs the call. \`SwaggerExplorer\`
below it is Swagger UI itself, for request and response detail.

## Known gaps

Swagger UI is third-party markup with its own type ramp, colour and focus
styles, so the explorer does not follow \`DESIGN.md\` — logged under
\`## Known Gaps\`. Try-it-out is disabled: one operation is live and the rest
would answer 404.
`,
      },
    },
  },
} satisfies Meta<typeof ApiDocsBody>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: `
The page as \`/docs\` renders it: summary strip, every operation grouped by tag
with its status and originating component, then the Swagger UI explorer.

Storybook has no \`/api/openapi.json\` to serve and the unpkg assets may not
load, so the explorer shows its fallback here. Everything above it is rendered
from the imported module and is identical to production.
`,
      },
    },
  },
};
