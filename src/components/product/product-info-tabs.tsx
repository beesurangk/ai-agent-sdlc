"use client";

import { useId, useState } from "react";
import type { Product } from "@/lib/data";
import { productDetail, productTabs } from "@/lib/data";
import { Stars } from "@/components/ui";

export function ProductInfoTabs({ product }: { product: Product }) {
  const [active, setActive] = useState(productTabs[0]);
  const baseId = useId();
  const tabId = (tab: string) => `${baseId}-tab-${tab.replace(/\W+/g, "-")}`;
  const panelId = `${baseId}-panel`;

  return (
    <section className="rounded-lg border border-line">
      {/* tab */}
      <div
        role="tablist"
        aria-label="Product information"
        className="no-scrollbar flex gap-5 overflow-x-auto border-b border-line px-5 pt-4"
      >
        {productTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={tabId(tab)}
            aria-selected={tab === active}
            aria-controls={panelId}
            tabIndex={tab === active ? 0 : -1}
            onClick={() => setActive(tab)}
            className={`whitespace-nowrap border-b-2 pb-2.5 text-[11px] font-medium transition-colors ${
              tab === active
                ? "border-brand text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab}
            {tab === "Reviews" ? ` (${product.reviews})` : null}
          </button>
        ))}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(active)}
        tabIndex={0}
        className="p-5"
      >
        {active === "Description" ? (
          <div className="max-w-md">
            <p className="text-[12px] leading-relaxed text-muted">
              {product.name} from {product.brand}. Picked, packed and chilled
              the same day, then shipped straight from the warehouse so it
              reaches you at the condition it left in. {product.sold} sold out
              of {product.stock} in stock this week.
            </p>
            <ul className="mt-4 space-y-2">
              {productDetail.highlights.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-[11px] leading-relaxed text-muted"
                >
                  <span className="text-brand" aria-hidden>
                    ◆
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {active === "Additional Info" ? (
          <dl className="grid max-w-2xl gap-x-6 gap-y-0 sm:grid-cols-2">
            {productDetail.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex justify-between gap-4 border-b border-line py-2.5 last:border-b-0"
              >
                <dt className="text-[11px] font-semibold text-ink">
                  {spec.label}
                </dt>
                <dd className="text-right text-[11px] text-muted">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {active === "Reviews" ? (
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center gap-3 rounded-md bg-surface px-4 py-3">
              <span className="text-xl font-bold text-ink">
                {product.rating}.0
              </span>
              <div>
                <Stars value={product.rating} />
                <p className="mt-1 text-[10px] text-muted">
                  Based on {product.reviews} verified purchases
                </p>
              </div>
            </div>

            {[
              {
                name: "Nattaya S.",
                body: "Arrived cold and sealed. Packaging held up well, will reorder.",
              },
              {
                name: "Pichai W.",
                body: "Good value at this price. Delivery was next morning as promised.",
              },
            ].map((review) => (
              <article
                key={review.name}
                className="border-b border-line pb-4 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-2">
                  <p className="text-[11px] font-semibold text-ink">
                    {review.name}
                  </p>
                  <Stars value={5} />
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                  {review.body}
                </p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
