import { openApiDocument } from "@/lib/openapi";

/**
 * The spec, served as JSON. `/docs` renders this exact document, so there is
 * only ever one copy of the contract.
 */
export function GET() {
  return Response.json(openApiDocument, {
    headers: {
      // Served to tooling (Swagger UI, codegen, Postman) as well as to /docs.
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
