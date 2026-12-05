import { listBrands } from "@/lib/db/queries";

/**
 * `GET /api/brands` — the four Featured Brands cards.
 *
 * `tone` is a hex value, not the Tailwind class the mock data used to carry.
 */
export function GET() {
  return Response.json({ items: listBrands() });
}
