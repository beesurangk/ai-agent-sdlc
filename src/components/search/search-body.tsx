import Link from "next/link";
import { ProductCard } from "@/components/ui/product-card";
import { SearchLoadMore } from "@/components/search/search-load-more";
import { toUiProduct, type ApiCategory, type ApiProduct, type PageInfo, type Sort } from "@/lib/api/shapes";

/**
 * `/search` — the page the header's search box has been submitting to nowhere
 * since the storefront was built.
 *
 * Server-rendered from the same query layer the API uses, so the first screen
 * needs no JavaScript: the form is a plain GET, the category chips are links,
 * and sorting is a `<select>` in a form that submits. Paging past the first
 * screen is the one client call, and it goes through `GET /api/products`.
 */

const SORT_LABELS: Record<Sort, string> = {
  relevance: "Relevance",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  rating: "Top rated",
  sold: "Best selling",
};

export type SearchQuery = {
  q: string;
  category: string;
  sort: Sort;
};

function queryString({ q, category, sort }: SearchQuery): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (sort !== "relevance") params.set("sort", sort);
  return params.toString();
}

export function SearchBody({
  query,
  categories,
  items,
  page,
}: {
  query: SearchQuery;
  categories: ApiCategory[];
  items: ApiProduct[];
  page: PageInfo;
}) {
  const activeCategory = categories.find((c) => c.slug === query.category);
  const params = queryString(query);

  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto max-w-[1240px] px-4 py-6">
        <nav aria-label="Breadcrumb" className="text-[11px] text-muted">
          <Link href="/" className="hover:text-brand">
            Home
          </Link>
          <span className="px-1.5" aria-hidden>
            ›
          </span>
          <span className="text-ink">Search</span>
        </nav>

        <h1 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {query.q ? (
            <>
              Results for{" "}
              <span className="text-brand-dark">&ldquo;{query.q}&rdquo;</span>
            </>
          ) : activeCategory ? (
            activeCategory.name
          ) : (
            "All products"
          )}
        </h1>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p aria-live="polite" className="text-[11px] text-muted">
            <strong className="font-semibold text-ink tabular-nums">
              {page.total}
            </strong>{" "}
            {page.total === 1 ? "product" : "products"}
            {activeCategory ? ` in ${activeCategory.name}` : ""}
          </p>

          {/* A GET form, so sorting works with scripting off. */}
          <form method="get" action="/search" className="flex items-center gap-2">
            {query.q ? <input type="hidden" name="q" value={query.q} /> : null}
            {query.category ? (
              <input type="hidden" name="category" value={query.category} />
            ) : null}
            <label
              htmlFor="search-sort"
              className="text-[10px] uppercase tracking-[0.12em] text-muted"
            >
              Sort
            </label>
            <select
              id="search-sort"
              name="sort"
              defaultValue={query.sort}
              className="rounded-md border border-line bg-white px-2 py-1.5 text-[11px] text-ink"
            >
              {(Object.keys(SORT_LABELS) as Sort[]).map((value) => (
                <option key={value} value={value}>
                  {SORT_LABELS[value]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md border border-line px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
            >
              Apply
            </button>
          </form>
        </div>

        {/* Category chips — links, not tabs: each one is a real URL. */}
        <ul className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          <li className="shrink-0">
            <Link
              href={`/search${query.q ? `?q=${encodeURIComponent(query.q)}` : ""}`}
              className={`block rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                query.category
                  ? "border-line text-muted hover:border-ink hover:text-ink"
                  : "border-brand bg-brand-soft text-ink"
              }`}
            >
              All
            </Link>
          </li>
          {categories.map((category) => {
            const active = category.slug === query.category;
            const href = `/search?${queryString({ ...query, category: category.slug })}`;
            return (
              <li key={category.slug} className="shrink-0">
                <Link
                  href={href}
                  className={`block rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-brand bg-brand-soft text-ink"
                      : "border-line text-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {category.name}{" "}
                  <span className="tabular-nums text-muted">
                    {category.productCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {items.length > 0 ? (
          <section className="mt-5">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {items.map((product) => (
                <li key={product.id}>
                  <ProductCard product={toUiProduct(product)} />
                </li>
              ))}
            </ul>
            <SearchLoadMore
              params={params}
              limit={page.limit}
              total={page.total}
              loaded={items.length}
            />
          </section>
        ) : (
          /* The empty state the storefront never had. Error recovery scored
             0/4 in the critique; a search that finds nothing is the most
             likely way anyone meets that gap. */
          <section className="mt-6 rounded-lg border border-line bg-surface px-6 py-12 text-center">
            <p className="text-4xl" aria-hidden>
              🔍
            </p>
            <h2 className="mt-3 text-[13px] font-bold text-ink">
              Nothing matched {query.q ? `“${query.q}”` : "that filter"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-[11px] leading-relaxed text-muted">
              Check the spelling, try a shorter word, or browse a category
              instead. The catalogue holds 16 products, so a very specific
              search will often come back empty.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link
                href="/search"
                className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark"
              >
                Browse everything
              </Link>
              <Link
                href="/"
                className="rounded-md border border-line bg-white px-5 py-2 text-[11px] font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
              >
                Back to the storefront
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
