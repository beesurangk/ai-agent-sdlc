import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/storefront/site-header";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductInfoTabs } from "@/components/product/product-info-tabs";
import { ProductCard, SectionHeader, Stars } from "@/components/ui";
import {
  allProducts,
  getProduct,
  getRelatedProducts,
  productDetail,
} from "@/lib/data";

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

  const related = getRelatedProducts(product.id);
  const soldPercent = Math.min(
    100,
    Math.round((product.sold / product.stock) * 100),
  );
  const remaining = Math.max(0, product.stock - product.sold);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 bg-white">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="border-b border-line bg-surface"
        >
          <ol className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-2 px-4 py-3 text-[11px] text-muted">
            <li>
              <Link href="/" className="hover:text-brand">
                Home
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li>
              <Link href="/" className="hover:text-brand">
                {product.brand}
              </Link>
            </li>
            <li aria-hidden>›</li>
            <li className="font-semibold text-ink">{product.name}</li>
          </ol>
        </nav>

        {/* Gallery + buy box */}
        <section className="mx-auto grid max-w-[1240px] gap-8 px-4 py-6 lg:grid-cols-[1fr_1.1fr]">
          <ProductGallery
            main={product.emoji}
            thumbs={productDetail.gallery}
            discount={product.discount}
            name={product.name}
          />

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
              {product.brand}
            </p>
            <h1 className="mt-2 text-[26px] font-bold leading-snug tracking-tight text-ink">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <Stars value={product.rating} />
                <span className="text-[10px] text-muted">
                  ({product.reviews} reviews)
                </span>
              </span>
              <span className="text-[10px] text-muted">
                SKU {productDetail.specs[4].value}
              </span>
              <span className="rounded-sm bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                {remaining > 0 ? "In stock" : "Out of stock"}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-sale">
                ${product.price.toFixed(2)}
              </span>
              {product.oldPrice ? (
                <>
                  <span className="text-[12px] text-muted line-through">
                    ${product.oldPrice.toFixed(2)}
                  </span>
                  <span className="rounded-sm bg-sale px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    -{product.discount}%
                  </span>
                </>
              ) : null}
              {product.unit ? (
                <span className="text-[11px] text-muted">
                  / {product.unit}
                </span>
              ) : null}
            </div>

            {/* progress-bar */}
            <div className="mt-5 max-w-xs">
              <div className="h-1 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full w-(--sold) rounded-full bg-brand"
                  style={{ "--sold": `${soldPercent}%` } as CSSProperties}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-muted">
                Sold: {product.sold} — only {remaining} left in stock
              </p>
            </div>

            <hr className="my-5 border-line" />

            <ProductPurchase product={product} />

            {/* promo-panel */}
            <dl className="mt-6 rounded-lg bg-brand-soft p-6">
              {productDetail.shipping.map((row) => (
                <div
                  key={row.label}
                  className="flex justify-between gap-4 border-b border-white/70 py-2 last:border-b-0"
                >
                  <dt className="text-[11px] font-semibold text-ink">
                    {row.label}
                  </dt>
                  <dd className="text-right text-[11px] text-muted">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Description / Info / Reviews */}
        <section className="mx-auto max-w-[1240px] px-4 py-6">
          <ProductInfoTabs product={product} />
        </section>

        {/* Related */}
        <div className="bg-surface py-4">
          <section className="mx-auto max-w-[1240px] px-4 py-6">
            <SectionHeader title="Related Products" linkLabel="All Products" />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {related.map((item) => (
                <li key={item.id}>
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
