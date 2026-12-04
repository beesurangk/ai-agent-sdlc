/**
 * The facts the end-to-end tests assert against, in one place.
 *
 * These are read out of the seeded catalogue, not invented: `scripts/seed.ts`
 * builds the database from `src/lib/data.ts`, so a product added there changes
 * what these tests expect. When a count here goes stale, the fix is to update
 * the number — not to loosen the assertion into something that cannot fail.
 */

/** Every product in the catalogue. `tests/api/*` counts the same rows. */
export const TOTAL_PRODUCTS = 16;

/** `/search` renders this many server-side; the rest arrive via "Load more". */
export const SEARCH_PAGE_SIZE = 12;

/** A product that exists, with the copy that identifies it on the page. */
export const KNOWN_PRODUCT = {
  id: "ts-2",
  name: "British Beef Steak 100% Halal Cut Fresh",
  brand: "Meat Brand",
  rating: 4,
  reviews: 88,
} as const;

/** No route and no row answers to this id. */
export const MISSING_PRODUCT_ID = "ts-does-not-exist";

/**
 * A missing id no server has rendered before.
 *
 * The status a missing product answers with depends on whether the id is
 * cold: the first request streams the prerendered shell, so the status line
 * is already committed when `notFound()` fires, and only the second request
 * for the same id can answer 404. A fixed id would pass or fail depending on
 * what ran before it — this keeps the cold path, which is the one a visitor
 * following a dead link actually takes.
 */
export const coldMissingProductId = () =>
  `ts-missing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * A query matching exactly two products: `British Beef Steak 100% Halal Cut
 * Fresh` and `British Beef Slices Upgrade 100% Halal`. `listProducts` searches
 * name and brand with a `LIKE`, so a shorter word would also match brands.
 */
export const QUERY_WITH_TWO_HITS = { term: "British Beef", hits: 2 } as const;

/** Nothing in the catalogue contains this. */
export const QUERY_WITH_NO_HITS = "zzzz-no-such-product";

/**
 * A tab category holding exactly one Best Seller (`bs-2`, the beef slices).
 * The tab strip filters the already-rendered band, so this is what narrowing
 * to Raw Meats must leave behind.
 */
export const TAB_WITH_ONE_BEST_SELLER = {
  label: "Raw Meats",
  remaining: 1,
} as const;

/**
 * A category that exists but holds no products. It is the reason
 * `TabbedProducts` has an empty state at all.
 */
export const EMPTY_CATEGORY = { label: "Pet Foods", slug: "pet-foods" } as const;

/** The developer pages, none of which is linked from the storefront. */
export const UNLINKED_PAGES = ["/design", "/docs", "/overview"] as const;
