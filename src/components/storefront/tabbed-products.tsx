"use client";

import { useId, useState } from "react";
import type { Product } from "@/lib/data";
import { ArrowButtons, ProductCard } from "@/components/ui";

export type ProductTab = { slug: string; name: string };

/** A product plus the category field the database now supplies. */
export type TabbedProduct = Product & { category: string };

/** `All` is not a category — it is the absence of a filter. */
const ALL: ProductTab = { slug: "all", name: "All" };

/**
 * A product rail with a category tab strip.
 *
 * The tabs **filter** now. They used to change only the underline, because
 * `Product` carried no category; the column exists in SQLite and arrives on
 * every product, so selecting a tab narrows the rail. Filtering happens on the
 * already-rendered set rather than refetching: the band holds six products, so
 * a round trip to `/api/products?category=` would cost more than it saves and
 * would turn a static page into a loading state.
 */
export function TabbedProducts({
  title,
  tabs,
  products,
  featureFirst = false,
}: {
  title: string;
  tabs: ProductTab[];
  products: TabbedProduct[];
  featureFirst?: boolean;
}) {
  const allTabs = [ALL, ...tabs];
  const [active, setActive] = useState(ALL.slug);
  // The page mounts this band twice, so the ids have to be per-instance.
  const baseId = useId();
  const tabId = (slug: string) => `${baseId}-tab-${slug}`;
  const panelId = `${baseId}-panel`;

  const shown =
    active === ALL.slug
      ? products
      : products.filter((product) => product.category === active);

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {title}
        </h2>
        <div
          role="tablist"
          aria-label={title}
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-4 overflow-x-auto"
        >
          {allTabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              id={tabId(tab.slug)}
              aria-selected={tab.slug === active}
              aria-controls={panelId}
              tabIndex={tab.slug === active ? 0 : -1}
              onClick={() => setActive(tab.slug)}
              className={`whitespace-nowrap border-b-2 pb-1 text-[11px] font-medium transition-colors ${
                tab.slug === active
                  ? "border-brand text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
        <div className="hidden sm:block">
          <ArrowButtons />
        </div>
      </div>

      {shown.length > 0 ? (
        <ul
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(active)}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {shown.map((product, i) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                featured={featureFirst && active === ALL.slug && i === 0}
              />
            </li>
          ))}
        </ul>
      ) : (
        /* An empty state, because a tab that filters can return nothing. Pet
           Foods has no products in the catalogue and now says so. */
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(active)}
          className="rounded-lg border border-line bg-surface px-4 py-10 text-center"
        >
          <p className="text-2xl" aria-hidden>
            🧺
          </p>
          <p className="mt-2 text-[12px] font-semibold text-ink">
            Nothing in this category yet
          </p>
          <p className="mt-1 text-[11px] text-muted">
            Pick another category, or browse everything under{" "}
            <strong className="font-semibold text-ink">All</strong>.
          </p>
        </div>
      )}
    </section>
  );
}
