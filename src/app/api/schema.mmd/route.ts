import { schemaDiagram } from "@/lib/db/schema-diagram";

/**
 * `GET /api/schema.mmd` — the database schema as Mermaid source.
 *
 * Text, not JSON: the response is meant to be pasted straight into a Markdown
 * fence, the Mermaid live editor, or `/mermaid.html`, which renders it.
 * Generated per request from the live schema, so it is never stale.
 */
export function GET() {
  return new Response(schemaDiagram(), {
    headers: {
      "content-type": "text/vnd.mermaid; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
