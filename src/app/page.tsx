import { SiteHeader } from "@/components/storefront/site-header";
import { StorefrontBands } from "@/components/storefront/storefront-bands";
import { SiteFooter } from "@/components/storefront/site-footer";
import { getStorefrontData } from "@/lib/storefront";

export default function Home() {
  const data = getStorefrontData();

  return (
    <>
      <SiteHeader />
      <StorefrontBands data={data} />
      <SiteFooter />
    </>
  );
}
