"use client";

import type { ComponentType } from "react";
import { SiteHeader } from "@/components/storefront/site-header";
import { StorefrontBands } from "@/components/storefront/storefront-bands";
import { SiteFooter } from "@/components/storefront/site-footer";
import { ProductDetailBody } from "@/components/product/product-detail-body";
import { DesignSystemBody } from "@/components/design/design-system-body";
import { ApiDocsBody } from "@/components/docs/api-docs-body";
import { SearchBody } from "@/components/search/search-body";
import { topSavers } from "@/lib/data";
import { openApiDocument } from "@/lib/openapi";
import { storefrontFixture } from "@/lib/fixtures";

/**
 * What each node on `/overview` shows: the real page, not a drawing of one.
 *
 * Every preview below mounts the same component the route itself renders, so a
 * change to the storefront shows up on the map without anyone redrawing
 * anything. `PageFrame` handles the scaling.
 */

export function StorefrontPreview() {
  return (
    <>
      <SiteHeader />
      <StorefrontBands data={storefrontFixture} />
      <SiteFooter />
    </>
  );
}

export function ProductPreview() {
  return (
    <>
      <SiteHeader />
      <ProductDetailBody product={topSavers[0]} />
      <SiteFooter />
    </>
  );
}

export function DesignPreview() {
  return <DesignSystemBody />;
}

/**
 * `/search` with a query that matches, rendered from the fixtures rather than
 * from SQLite — this file is a client component and the database is server
 * side. The shape is the API's, because that is what the page receives.
 */
export function SearchPreview() {
  const items = storefrontFixture.bestSellers.slice(0, 6).map((product) => ({
    id: product.id,
    brand: product.brand,
    name: product.name,
    emoji: product.emoji,
    category: product.category,
    rating: product.rating,
    reviews: product.reviews,
    price: { amount: Math.round(product.price * 100), currency: "USD" },
    oldPrice: product.oldPrice
      ? { amount: Math.round(product.oldPrice * 100), currency: "USD" }
      : null,
    discount: product.discount ?? null,
    sold: product.sold,
    stock: product.stock,
    unit: product.unit ?? null,
  }));

  return (
    <>
      <SiteHeader />
      <SearchBody
        query={{ q: "fresh", category: "", sort: "relevance" }}
        categories={storefrontFixture.categories.map((category) => ({
          slug: category.slug,
          name: category.name,
          emoji: category.emoji,
          productCount: 2,
          featured: false,
        }))}
        items={items}
        page={{ page: 1, limit: 12, total: items.length, hasMore: false }}
      />
      <SiteFooter />
    </>
  );
}

export function DocsPreview() {
  return <ApiDocsBody />;
}

/**
 * The two route handlers have no page to mount — a JSON response is not a
 * component. These render the response itself, which is the honest preview:
 * what you get if you open the URL.
 */
function JsonPreview({ body }: { body: string }) {
  return (
    <div className="h-full w-full overflow-hidden bg-white p-8">
      <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink">
        {body}
      </pre>
    </div>
  );
}

const specExcerpt = `${JSON.stringify(openApiDocument, null, 2)
  .split("\n")
  .slice(0, 36)
  .join("\n")}\n…`;

export function OpenApiPreview() {
  return <JsonPreview body={specExcerpt} />;
}

export function HelloPreview() {
  return <JsonPreview body={'{ "message": "Hello World" }'} />;
}

/**
 * `/overview` is the one page that cannot mount itself — rendering `UiFlow`
 * inside a `UiFlow` node recurses forever. This stands in for it: the same
 * header and page furniture, with a drawing of the canvas where the canvas
 * would be.
 */
export function OverviewPreview() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <div className="mx-auto max-w-[1240px] px-4 py-6">
          <p className="text-[11px] text-muted">Home › UI Flow</p>
          <h1 className="mt-3 text-[26px] font-bold tracking-tight text-ink">
            UI Flow
          </h1>
          <p className="mt-2 max-w-md text-[11px] leading-relaxed text-muted">
            Every route this project builds, and every link between them.
          </p>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-3">
            {["Route files", "Pages", "Links", "Dead links"].map((label) => (
              <div key={label}>
                <dt className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  {label}
                </dt>
                <dd className="mt-0.5 h-4 w-8 rounded-sm bg-surface" />
              </div>
            ))}
          </dl>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_260px]">
            <div className="relative h-[420px] overflow-hidden rounded-lg border border-line bg-surface">
              <svg
                viewBox="0 0 400 240"
                className="absolute inset-0 h-full w-full"
                aria-hidden
              >
                <path
                  d="M150 70 L150 140"
                  stroke="var(--color-brand)"
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  d="M90 55 L55 95"
                  stroke="var(--color-line)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  fill="none"
                />
                <rect
                  x="100"
                  y="20"
                  width="100"
                  height="50"
                  rx="6"
                  fill="#fff"
                  stroke="var(--color-line)"
                  strokeWidth="2"
                />
                <rect
                  x="100"
                  y="140"
                  width="100"
                  height="50"
                  rx="6"
                  fill="#fff"
                  stroke="var(--color-line)"
                  strokeWidth="2"
                />
                <rect
                  x="250"
                  y="20"
                  width="100"
                  height="50"
                  rx="6"
                  fill="#fff"
                  stroke="var(--color-brand)"
                  strokeWidth="2"
                />
                <rect
                  x="10"
                  y="95"
                  width="80"
                  height="44"
                  rx="6"
                  fill="#fff"
                  stroke="var(--color-line)"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              </svg>
            </div>
            <div className="space-y-3">
              <div className="h-24 rounded-lg border border-line" />
              <div className="h-32 rounded-lg border border-line" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

/** Not a page — the box every `href="#"` points at. */
export function NowherePreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-surface">
      <div className="text-center">
        <p className="text-[64px] leading-none" aria-hidden>
          🚫
        </p>
        <code className="mt-4 block text-[28px] font-bold text-muted">
          href=&quot;#&quot;
        </code>
        <p className="mt-3 text-[18px] text-muted">No page is rendered.</p>
      </div>
    </div>
  );
}

export const previews: Record<string, ComponentType> = {
  home: StorefrontPreview,
  product: ProductPreview,
  design: DesignPreview,
  search: SearchPreview,
  docs: DocsPreview,
  openapi: OpenApiPreview,
  hello: HelloPreview,
  overview: OverviewPreview,
  nowhere: NowherePreview,
};
