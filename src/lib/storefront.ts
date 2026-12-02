import "server-only";
import {
  listBrands,
  listCategories,
  listProducts,
  listPromotions,
  toUiBrand,
  toUiProduct,
  type ApiPromotion,
} from "@/lib/db/queries";
import type { HeroPromotion } from "@/components/storefront/hero";
import type { StorefrontData } from "@/components/storefront/storefront-bands";

/**
 * One read of the catalogue for `/`.
 *
 * Six queries against SQLite, assembled into the single prop `StorefrontBands`
 * takes. `server-only` is imported at the top so a stray client import fails
 * the build rather than trying to bundle `node:sqlite` for the browser.
 *
 * Synchronous on purpose: `node:sqlite` is a synchronous driver, the file is
 * local, and the whole homepage is six queries over sixteen rows. Keeping it
 * sync is what lets `/` stay a prerendered static page under
 * `cacheComponents` — there is no promise for the renderer to suspend on.
 */

const EMPTY: HeroPromotion = {
  headline: "",
  body: null,
  ctaLabel: null,
  emoji: null,
};

function toHero(promotion: ApiPromotion | undefined): HeroPromotion {
  if (!promotion) return EMPTY;
  return {
    headline: promotion.headline,
    body: promotion.body,
    ctaLabel: promotion.ctaLabel,
    emoji: promotion.emoji,
  };
}

export function getStorefrontData(): StorefrontData {
  const promotions = listPromotions();
  const withCategory = (rail: "best-sellers" | "just-landing") =>
    listProducts({ rail, limit: 12 }).items.map((product) => ({
      ...toUiProduct(product),
      category: product.category,
    }));

  return {
    hero: toHero(promotions.find((p) => p.placement === "hero")),
    heroSide: toHero(promotions.find((p) => p.placement === "hero-side")),
    categories: listCategories("tiles").map((category) => ({
      slug: category.slug,
      name: category.name,
      emoji: category.emoji,
      featured: category.featured,
    })),
    brands: listBrands().map(toUiBrand),
    topSavers: listProducts({ rail: "top-savers", limit: 4 }).items.map(
      toUiProduct,
    ),
    bestSellers: withCategory("best-sellers"),
    justLanding: withCategory("just-landing"),
    tabs: listCategories("tabs").map((category) => ({
      slug: category.slug,
      name: category.name,
    })),
  };
}
