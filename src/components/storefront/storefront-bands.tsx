import { Hero } from "@/components/storefront/hero";
import { BrowseByCategory } from "@/components/storefront/browse-by-category";
import { FeaturedBrands } from "@/components/storefront/featured-brands";
import { TopSaverToday } from "@/components/storefront/top-saver-today";
import { TabbedProducts } from "@/components/storefront/tabbed-products";
import { bestSellerTabs, bestSellers, justLanding } from "@/lib/data";

/**
 * Everything on `/` below the header.
 *
 * Lifted out of the route so `/overview` can render the real storefront inside
 * a scaled preview frame. The page and the preview cannot drift apart.
 */
export function StorefrontBands() {
  return (
    <main className="flex-1 bg-white">
      <Hero />
      <BrowseByCategory />
      <FeaturedBrands />
      <TopSaverToday />

      <div className="bg-surface py-4">
        <TabbedProducts
          title="Best Seller"
          tabs={bestSellerTabs}
          products={bestSellers}
          featureFirst
        />
        <TabbedProducts
          title="Just Landing"
          tabs={bestSellerTabs}
          products={justLanding}
        />
      </div>
    </main>
  );
}
