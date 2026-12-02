import { productDetail } from "@/lib/data";

/**
 * The page's ending, and the storefront's only answer to "will it be fresh"
 * and "when does it arrive".
 *
 * Both storefront pages previously stopped dead after their last card: no
 * footer, no closing landmark, no delivery promise, and no contact anywhere
 * below `lg` where the header's phone number is hidden.
 *
 * Every entry here is a **statement, not a link**. There is no `/delivery`,
 * `/returns` or `/contact` route, and the storefront already renders enough
 * `href="#"` that one more would be worse than none. The phone is a real
 * `tel:` link because that one works.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1240px] px-4 py-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="flex items-center gap-2">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-soft text-lg"
                aria-hidden
              >
                🛒
              </span>
              <span className="leading-none">
                <span className="block text-lg font-extrabold tracking-tight text-ink">
                  Farmart
                </span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                  Grocery
                </span>
              </span>
            </p>
            <p className="mt-3 max-w-md text-[11px] leading-relaxed text-muted">
              Picked, packed and chilled the same day, then shipped straight
              from the warehouse.
            </p>
          </div>

          <div>
            <h2 className="text-[11px] font-bold text-ink">Delivery</h2>
            <dl className="mt-3 space-y-2">
              {productDetail.shipping.map((row) => (
                <div key={row.label} className="flex justify-between gap-4">
                  <dt className="text-[11px] text-muted">{row.label}</dt>
                  <dd className="text-right text-[11px] font-semibold text-ink">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h2 className="text-[11px] font-bold text-ink">Freshness</h2>
            <ul className="mt-3 space-y-2">
              {productDetail.highlights.slice(0, 3).map((item) => (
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

          <div>
            <h2 className="text-[11px] font-bold text-ink">Support</h2>
            <p className="mt-3">
              <a
                href="tel:+88003326566"
                className="text-sm font-bold text-ink hover:text-brand"
              >
                8 800 332 65-66
              </a>
            </p>
            <p className="mt-1 text-[11px] text-muted">
              Open 24/7, including weekends.
            </p>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Something wrong with an order? Call us before you open the seal
              and we will replace it.
            </p>
          </div>
        </div>

        <p className="mt-8 border-t border-line pt-5 text-[11px] text-muted">
          {/* A literal, not `new Date()`: `cacheComponents` rejects an unstable
              value while prerendering, and every storefront page is static. */}
          © 2026 Farmart. Prices include VAT.
        </p>
      </div>
    </footer>
  );
}
