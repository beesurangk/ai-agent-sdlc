import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/storefront/site-header";
import { SiteFooter } from "@/components/storefront/site-footer";
import { SearchBody, type SearchQuery } from "@/components/search/search-body";
import { listCategories, listProducts, sorts, type Sort } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Search — Farmart",
  description: "Search the Farmart catalogue by name, brand or category.",
};

/** The first screen; the client pages past it through `GET /api/products`. */
const PAGE_SIZE = 12;

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value) ?? "";

  const sortParam = first(params.sort);
  const query: SearchQuery = {
    q: first(params.q).slice(0, 120),
    category: first(params.category),
    // An unknown sort falls back rather than 400s: a person editing the URL
    // should still get results, and the API is where strictness belongs.
    sort: sorts.includes(sortParam as Sort) ? (sortParam as Sort) : "relevance",
  };

  const result = listProducts({
    q: query.q || undefined,
    category: query.category || undefined,
    sort: query.sort,
    limit: PAGE_SIZE,
  });

  return (
    <SearchBody
      query={query}
      categories={listCategories("search")}
      items={result.items}
      page={result.page}
    />
  );
}

function SearchPending() {
  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto max-w-[1240px] px-4 py-6">
        <p className="text-[11px] text-muted">Searching…</p>
      </div>
    </main>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <>
      <SiteHeader />
      {/* The header and footer prerender; only the results depend on the
          query string, so they are the dynamic hole under `cacheComponents`. */}
      <Suspense fallback={<SearchPending />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
      <SiteFooter />
    </>
  );
}
