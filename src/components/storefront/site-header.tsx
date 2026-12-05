import { mainNav, shopByCategory } from "@/lib/data";
import { toSlug } from "@/lib/slug";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white">
      {/* Top bar: logo, search, contact, account, cart */}
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-4 px-4 py-3.5">
        <a href="#" className="flex shrink-0 items-center gap-2">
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
        </a>

        {/* A plain GET to /search: no JavaScript, no handler, and the query
            string it produces is the same one `GET /api/products` takes. */}
        <form
          action="/search"
          method="get"
          className="order-3 flex w-full items-center rounded-md border border-line md:order-none md:ml-6 md:w-auto md:flex-1"
          role="search"
        >
          <label className="sr-only" htmlFor="site-search">
            Search products
          </label>
          <select
            name="category"
            aria-label="Category"
            className="shrink-0 rounded-l-md border-r border-line bg-transparent px-3 py-2 text-[11px] uppercase tracking-wide text-muted outline-none"
            defaultValue=""
          >
            <option value="">All Categories</option>
            {shopByCategory.slice(0, 6).map((c) => (
              <option key={c} value={toSlug(c)}>
                {c}
              </option>
            ))}
          </select>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="I'm searching for..."
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            aria-label="Search"
            className="px-3 py-2 text-muted hover:text-brand"
          >
            🔍
          </button>
        </form>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="mr-3 hidden text-right lg:block">
            <p className="text-sm font-bold text-ink">8 800 332 65-66</p>
            <p className="text-[10px] text-muted">Support 24/7</p>
          </div>

          <button
            type="button"
            aria-label="Account"
            className="inline-flex h-11 w-11 items-center justify-center text-lg text-muted hover:text-brand"
          >
            👤
          </button>

          <button
            type="button"
            aria-label="Wishlist"
            className="relative inline-flex h-11 w-11 items-center justify-center text-lg text-muted hover:text-brand"
          >
            ♡
            <span className="absolute right-1.5 top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
              2
            </span>
          </button>

          <button
            type="button"
            className="flex min-h-11 items-center gap-2 py-1 pl-1 text-left"
            aria-label="Cart"
          >
            <span className="relative text-lg text-muted" aria-hidden>
              🛍️
              <span className="absolute -right-1.5 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
                3
              </span>
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-[10px] text-muted">Your Cart</span>
              <span className="block text-xs font-bold text-ink">
                $2,690.50
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Category nav bar */}
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-4">
          <details className="group relative py-0">
            <summary className="-mb-px flex cursor-pointer list-none items-center gap-2 bg-brand px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-ink">
              <span aria-hidden>☰</span> Shop By Category
            </summary>
            <ul className="absolute left-0 top-full z-20 w-64 rounded-b-md border border-line border-t-0 bg-white py-2 shadow-lg">
              {shopByCategory.map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="block px-4 py-2 text-xs text-muted hover:bg-brand-soft hover:text-ink"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <nav aria-label="Main" className="min-w-0 flex-1">
            <ul className="no-scrollbar flex items-center gap-5 overflow-x-auto py-2.5">
              {mainNav.map((item) => (
                <li key={item.label} className="shrink-0">
                  <a
                    href="#"
                    className="flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-ink hover:text-brand"
                  >
                    {item.label}
                    {item.hasMenu ? (
                      <span className="text-[10px] text-muted" aria-hidden>
                        ▼
                      </span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href="#"
            className="hidden shrink-0 items-center gap-1.5 text-[11px] text-muted hover:text-brand lg:flex"
          >
            <span aria-hidden>↺</span> Recently Viewed
          </a>
        </div>
      </div>
    </header>
  );
}
