"use client";

import { useState } from "react";
import type { Product } from "@/lib/data";
import { ArrowButtons, ProductCard } from "@/components/ui";

export function TabbedProducts({
  title,
  tabs,
  products,
  featureFirst = false,
}: {
  title: string;
  tabs: string[];
  products: Product[];
  featureFirst?: boolean;
}) {
  const [active, setActive] = useState(tabs[0]);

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
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={tab === active}
              onClick={() => setActive(tab)}
              className={`whitespace-nowrap border-b-2 pb-1 text-[11px] font-medium transition-colors ${
                tab === active
                  ? "border-brand text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="hidden sm:block">
          <ArrowButtons />
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {products.map((product, i) => (
          <li key={product.id}>
            <ProductCard product={product} featured={featureFirst && i === 0} />
          </li>
        ))}
      </ul>
    </section>
  );
}
