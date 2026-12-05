import { badRequest } from "@/lib/api/problem";
import { listPromotions } from "@/lib/db/queries";

/**
 * `GET /api/promotions` — hero copy, the side panel and the countdown.
 *
 * `endsAt` is the field the countdown pill never had. It is stored as a fixed
 * timestamp rather than computed per request: `cacheComponents` fails the
 * build on an unstable value during prerender, so a promotion that ends
 * "eight hours from now" would break `npm run build` the moment a page read
 * it.
 */

const PLACEMENTS = ["hero", "hero-side", "top-saver"];

export function GET(request: Request) {
  const url = new URL(request.url);
  const placement = url.searchParams.get("placement");

  if (placement !== null && !PLACEMENTS.includes(placement)) {
    return badRequest(url.pathname + url.search, [
      {
        field: "placement",
        message: `Must be one of ${PLACEMENTS.join(", ")}.`,
      },
    ]);
  }

  return Response.json({ items: listPromotions(placement ?? undefined) });
}
