import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { BrowseByCategory } from "@/components/browse-by-category";
import { FeaturedBrands } from "@/components/featured-brands";
import { TopSaverToday } from "@/components/top-saver-today";
import { TabbedProducts } from "@/components/tabbed-products";
import { bestSellerTabs, bestSellers, justLanding } from "@/lib/data";

export default function Home() {
  return (
    <>
      <SiteHeader />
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
    </>
  );
}
