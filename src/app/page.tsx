import { SiteHeader } from "@/components/storefront/site-header";
import { StorefrontBands } from "@/components/storefront/storefront-bands";
import { SiteFooter } from "@/components/storefront/site-footer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <StorefrontBands />
      <SiteFooter />
    </>
  );
}
