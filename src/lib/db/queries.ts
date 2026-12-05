import { db } from "@/lib/db/client";
import {
  toApiProduct,
  type ApiBrand,
  type ApiCategory,
  type ApiProduct,
  type ApiPromotion,
  type CategorySurface,
  type PageInfo,
  type ProductRow,
  type Rail,
  type Sort,
} from "@/lib/api/shapes";
import type { Brand, Category } from "@/lib/data";

/**
 * Every read the storefront and the API share.
 *
 * One layer, two shapes. The route handlers serve the `Api*` types from
 * `src/lib/api/shapes.ts` — money as integer minor units, categories as slugs,
 * exactly what `src/lib/openapi.ts` specifies. The server components render
 * the UI types already in `src/lib/data.ts`, and `toUiProduct` is the single
 * conversion between them.
 *
 * Pages call these functions directly rather than fetching their own HTTP
 * routes: during prerender that would be the server making a request to
 * itself, which cannot work while the server is still starting and would turn
 * a static page dynamic. The HTTP API exists for clients that are not this
 * render pass — the browser, Swagger UI, anything else.
 */

export * from "@/lib/api/shapes";

export type ListProductsParams = {
  rail?: Rail;
  category?: string;
  q?: string;
  sort?: Sort;
  page?: number;
  limit?: number;
};

const ORDER_BY: Record<Sort, string> = {
  // "Relevance" with no query is the catalogue's own order — the rails are
  // curated, and a rail that reorders itself is not the rail anyone designed.
  relevance: "p.rail, p.position",
  "price-asc": "p.price_cents ASC",
  "price-desc": "p.price_cents DESC",
  rating: "p.rating DESC, p.reviews DESC",
  sold: "p.sold DESC",
};

export function listProducts({
  rail,
  category,
  q,
  sort = "relevance",
  page = 1,
  limit = 6,
}: ListProductsParams = {}): { items: ApiProduct[]; page: PageInfo } {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (rail) {
    where.push("p.rail = ?");
    params.push(rail);
  }
  if (category) {
    where.push("p.category_slug = ?");
    params.push(category);
  }
  if (q) {
    // SQLite's LIKE is already case-insensitive for ASCII. Escaping `%` and
    // `_` keeps a search for "100%" from matching the whole catalogue.
    const term = `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    where.push("(p.name LIKE ? ESCAPE '\\' OR p.brand LIKE ? ESCAPE '\\')");
    params.push(term, term);
  }

  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (
    db()
      .prepare(`SELECT count(*) AS n FROM products p ${clause}`)
      .get(...params) as { n: number }
  ).n;

  const offset = (page - 1) * limit;
  const rows = db()
    .prepare(
      `SELECT p.* FROM products p ${clause}
       ORDER BY ${ORDER_BY[sort]} LIMIT ? OFFSET ?`,
    )
    .all(...params, limit, offset) as unknown as ProductRow[];

  return {
    items: rows.map(toApiProduct),
    page: { page, limit, total, hasMore: offset + rows.length < total },
  };
}

export function listCategories(surface?: CategorySurface): ApiCategory[] {
  const column = surface ? `in_${surface}` : null;
  const rows = db()
    .prepare(
      `SELECT c.slug, c.name, c.emoji, c.featured,
              (SELECT count(*) FROM products p WHERE p.category_slug = c.slug)
                AS product_count
       FROM categories c
       ${column ? `WHERE c.${column} = 1` : ""}
       ORDER BY c.position`,
    )
    .all() as unknown as {
    slug: string;
    name: string;
    emoji: string;
    featured: number;
    product_count: number;
  }[];

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    emoji: row.emoji,
    productCount: row.product_count,
    featured: row.featured === 1,
  }));
}

export function listBrands(): ApiBrand[] {
  return db()
    .prepare(
      `SELECT label, title, emoji, tone, href FROM brands ORDER BY position`,
    )
    .all() as unknown as ApiBrand[];
}

export function listPromotions(placement?: string): ApiPromotion[] {
  const rows = db()
    .prepare(
      `SELECT id, placement, headline, body, cta_label, cta_href, emoji, ends_at
       FROM promotions
       ${placement ? "WHERE placement = ?" : ""}
       ORDER BY position`,
    )
    .all(...(placement ? [placement] : [])) as unknown as {
    id: string;
    placement: string;
    headline: string;
    body: string | null;
    cta_label: string | null;
    cta_href: string | null;
    emoji: string | null;
    ends_at: string | null;
  }[];

  return rows.map((row) => ({
    id: row.id,
    placement: row.placement,
    headline: row.headline,
    body: row.body,
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    emoji: row.emoji,
    endsAt: row.ends_at,
  }));
}

/** The UI types the bands take, read in one pass for `/`. */
export function getUiCategory(slug: string): ApiCategory | undefined {
  return listCategories().find((category) => category.slug === slug);
}

export function toUiCategory(category: ApiCategory): Category {
  return { name: category.name, emoji: category.emoji };
}

export function toUiBrand(brand: ApiBrand): Brand {
  return {
    label: brand.label,
    title: brand.title,
    emoji: brand.emoji,
    tone: brand.tone,
  };
}
