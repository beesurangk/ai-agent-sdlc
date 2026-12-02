/**
 * One spelling rule for category slugs.
 *
 * `src/lib/data.ts` carries three disagreeing lists — `categories` (8, with
 * emoji), `shopByCategory` (10 strings) and `bestSellerTabs` (7, spelled
 * `Coffee & Teas` where the others say `Coffees and Teas`). The database keys
 * categories by slug, so the seed and the UI have to agree on how a display
 * name becomes one. That rule lives here and nowhere else.
 */
export function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
