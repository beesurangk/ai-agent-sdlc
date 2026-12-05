import type { Product } from "@/lib/data";

/**
 * The shapes `src/lib/openapi.ts` specifies, and the conversions between them
 * and the UI types in `src/lib/data.ts`.
 *
 * Deliberately free of any database import: `src/components/search` runs some
 * of this in the browser, and `node:sqlite` has no browser build. The query
 * layer imports these; nothing here imports the query layer.
 */

const CURRENCY = "USD";

export type ApiMoney = { amount: number; currency: string };

export type ApiProduct = {
  id: string;
  brand: string;
  name: string;
  emoji: string;
  category: string;
  rating: number;
  reviews: number;
  price: ApiMoney;
  oldPrice: ApiMoney | null;
  discount: number | null;
  sold: number;
  stock: number;
  unit: string | null;
};

export type ApiCategory = {
  slug: string;
  name: string;
  emoji: string;
  productCount: number;
  featured: boolean;
};

export type ApiBrand = {
  label: string;
  title: string;
  emoji: string;
  tone: string;
  href: string | null;
};

export type ApiPromotion = {
  id: string;
  placement: string;
  headline: string;
  body: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  emoji: string | null;
  endsAt: string | null;
};

export type PageInfo = {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
};

export type Rail = "top-savers" | "best-sellers" | "just-landing";
export type Sort = "relevance" | "price-asc" | "price-desc" | "rating" | "sold";
export type CategorySurface = "tiles" | "menu" | "tabs" | "search";

export const rails: Rail[] = ["top-savers", "best-sellers", "just-landing"];
export const sorts: Sort[] = [
  "relevance",
  "price-asc",
  "price-desc",
  "rating",
  "sold",
];
export const categorySurfaces: CategorySurface[] = [
  "tiles",
  "menu",
  "tabs",
  "search",
];

export type ProductRow = {
  id: string;
  brand: string;
  name: string;
  emoji: string;
  category_slug: string;
  rating: number;
  reviews: number;
  price_cents: number;
  old_price_cents: number | null;
  discount: number | null;
  sold: number;
  stock: number;
  unit: string | null;
};

const money = (cents: number): ApiMoney => ({
  amount: cents,
  currency: CURRENCY,
});

export function toApiProduct(row: ProductRow): ApiProduct {
  return {
    id: row.id,
    brand: row.brand,
    name: row.name,
    emoji: row.emoji,
    category: row.category_slug,
    rating: row.rating,
    reviews: row.reviews,
    price: money(row.price_cents),
    oldPrice: row.old_price_cents === null ? null : money(row.old_price_cents),
    discount: row.discount,
    sold: row.sold,
    stock: row.stock,
    unit: row.unit,
  };
}

/** API shape → the `Product` the components already render. */
export function toUiProduct(product: ApiProduct): Product & { category: string } {
  return {
    id: product.id,
    brand: product.brand,
    name: product.name,
    emoji: product.emoji,
    category: product.category,
    rating: product.rating,
    reviews: product.reviews,
    price: product.price.amount / 100,
    ...(product.oldPrice ? { oldPrice: product.oldPrice.amount / 100 } : {}),
    ...(product.discount ? { discount: product.discount } : {}),
    sold: product.sold,
    stock: product.stock,
    ...(product.unit ? { unit: product.unit } : {}),
  };
}
