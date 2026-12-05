import {
  bestSellerTabs,
  bestSellers,
  categories,
  featuredBrands,
  justLanding,
  topSavers,
  type Product,
} from "@/lib/data";
import { toSlug } from "@/lib/slug";
import type { StorefrontData } from "@/components/storefront/storefront-bands";

/**
 * The storefront's data, built from the mock catalogue instead of SQLite.
 *
 * Storybook runs in a browser and the `/overview` previews are client
 * components — neither can open a database. They render the same components
 * the route renders, with the same shape of data, from the fixtures in
 * `src/lib/data.ts` that seed that database in the first place.
 *
 * The category each product belongs to is the one field the fixtures cannot
 * supply, because `Product` has no such field; the seed assigns it by hand.
 * Here it is derived from the id prefix, which is enough to show the tabs
 * filtering in a story and is never served to anyone.
 */

const storyCategory = (product: Product) =>
  toSlug(
    product.id.startsWith("bs-")
      ? categories[product.id === "bs-3" ? 0 : 3].name
      : categories[6].name,
  );

const withCategory = (products: Product[]) =>
  products.map((product) => ({ ...product, category: storyCategory(product) }));

export const storefrontFixture: StorefrontData = {
  hero: {
    headline: "Active Summer With\nJuice Milk 300ml",
    body: "New arrivals with natural fruits, pure milk, sweetest for summer.",
    ctaLabel: "Shop Now",
    emoji: "🧃",
  },
  heroSide: {
    headline: "20% SALE OFF",
    body: "Synthetic seeds\nNet 2.0 OZ",
    ctaLabel: "Shop Now",
    emoji: "🥡",
  },
  categories: categories.map((category, i) => ({
    slug: toSlug(category.name),
    name: category.name,
    emoji: category.emoji,
    featured: i === 1,
  })),
  brands: featuredBrands,
  topSavers,
  bestSellers: withCategory(bestSellers),
  justLanding: withCategory(justLanding),
  tabs: bestSellerTabs
    .filter((tab) => tab !== "All")
    .map((tab) => ({ slug: toSlug(tab), name: tab })),
};
