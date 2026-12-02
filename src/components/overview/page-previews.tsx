"use client";

import type { ComponentType } from "react";
import { SiteHeader } from "@/components/storefront/site-header";
import { StorefrontBands } from "@/components/storefront/storefront-bands";
import { SiteFooter } from "@/components/storefront/site-footer";
import { ProductDetailBody } from "@/components/product/product-detail-body";
import { DesignSystemBody } from "@/components/design/design-system-body";
import { topSavers } from "@/lib/data";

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
      <StorefrontBands />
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
  overview: OverviewPreview,
  nowhere: NowherePreview,
};
