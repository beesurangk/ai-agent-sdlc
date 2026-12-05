import { Hero, type HeroPromotion } from "@/components/storefront/hero";
import {
  BrowseByCategory,
  type CategoryTile,
} from "@/components/storefront/browse-by-category";
import { FeaturedBrands } from "@/components/storefront/featured-brands";
import { TopSaverToday } from "@/components/storefront/top-saver-today";
import {
  TabbedProducts,
  type ProductTab,
  type TabbedProduct,
} from "@/components/storefront/tabbed-products";
import type { Brand, Product } from "@/lib/data";

export type StorefrontData = {
  hero: HeroPromotion;
  heroSide: HeroPromotion;
  categories: CategoryTile[];
  brands: Brand[];
  topSavers: Product[];
  bestSellers: TabbedProduct[];
  justLanding: TabbedProduct[];
  tabs: ProductTab[];
};

/**
 * Everything on `/` below the header.
 *
 * Lifted out of the route so `/overview` can render the real storefront inside
 * a scaled preview frame. The page and the preview cannot drift apart.
 *
 * It takes all of its data as one prop now. The route reads SQLite and passes
 * it down; Storybook and the `/overview` previews pass fixtures built from
 * `src/lib/data.ts`. Neither one needs a database in the browser, and the
 * bands stay server components.
 */
export function StorefrontBands({ data }: { data: StorefrontData }) {
  return (
    <main className="flex-1 bg-white">
      <Hero main={data.hero} side={data.heroSide} />
      <BrowseByCategory categories={data.categories} />
      <FeaturedBrands brands={data.brands} />
      <TopSaverToday products={data.topSavers} />

      <div className="bg-surface py-4">
        <TabbedProducts
          title="Best Seller"
          tabs={data.tabs}
          products={data.bestSellers}
          featureFirst
        />
        <TabbedProducts
          title="Just Landing"
          tabs={data.tabs}
          products={data.justLanding}
        />
      </div>
    </main>
  );
}
