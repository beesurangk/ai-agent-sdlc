import { badRequest } from "@/lib/api/problem";
import {
  categorySurfaces,
  listCategories,
  type CategorySurface,
} from "@/lib/db/queries";

/**
 * `GET /api/categories` — one list where the mock data had three.
 *
 * `surface` filters to what a given surface shows: `tiles` (the 8 with emoji),
 * `menu` (all 10), `tabs` (the strip on the product bands) or `search` (the
 * header dropdown). The spelling divergence the contract calls out —
 * `Coffee & Teas` against `Coffees and Teas` — is resolved in the seed, so
 * every surface now names the same slug.
 */
export function GET(request: Request) {
  const url = new URL(request.url);
  const surface = url.searchParams.get("surface");

  if (
    surface !== null &&
    !categorySurfaces.includes(surface as CategorySurface)
  ) {
    return badRequest(url.pathname + url.search, [
      {
        field: "surface",
        message: `Must be one of ${categorySurfaces.join(", ")}.`,
      },
    ]);
  }

  return Response.json({
    items: listCategories((surface as CategorySurface) ?? undefined),
  });
}
