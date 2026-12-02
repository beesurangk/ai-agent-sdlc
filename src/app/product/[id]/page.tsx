import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/storefront/site-header";
import { ProductDetailBody } from "@/components/product/product-detail-body";
import { SiteFooter } from "@/components/storefront/site-footer";
import { allProducts, getProduct } from "@/lib/data";

export function generateStaticParams() {
  return allProducts.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);

  return {
    title: product ? `${product.name} — Farmart` : "Product not found — Farmart",
    description: product
      ? `${product.brand} · $${product.price.toFixed(2)}`
      : undefined,
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/product/[id]">) {
  const { id } = await params;
  const product = getProduct(id);

  if (!product) notFound();

  return (
    <>
      <SiteHeader />
      <ProductDetailBody product={product} />
      <SiteFooter />
    </>
  );
}
