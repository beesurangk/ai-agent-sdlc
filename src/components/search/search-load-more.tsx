"use client";

import { useState } from "react";
import { ProductCard } from "@/components/ui/product-card";
import { toUiProduct, type ApiProduct, type PageInfo } from "@/lib/api/shapes";

/**
 * The one place the browser talks to the HTTP API.
 *
 * Everything above it on `/search` is server-rendered from the same query
 * layer; this button pages through the rest with
 * `GET /api/products?page=n`. That is the honest division: the first render
 * cannot fetch its own server, and a "load more" button has no business
 * re-rendering the page.
 *
 * It renders the failure. The route answers RFC 9457 problems, so a failed
 * page shows its `title` and offers the request again rather than silently
 * doing nothing — the storefront's missing error states are the reason the
 * contract specifies `Problem` at all.
 */

type Problem = { title?: string; detail?: string };

export function SearchLoadMore({
  params,
  limit,
  total,
  loaded,
}: {
  /** The query string of the search being paged, without `page`. */
  params: string;
  limit: number;
  total: number;
  /** How many the server already rendered. */
  loaded: number;
}) {
  const [items, setItems] = useState<ApiProduct[]>([]);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shown = loaded + items.length;
  const hasMore = shown < total;

  async function loadMore() {
    setPending(true);
    setError(null);
    const next = page + 1;
    try {
      // Built through URLSearchParams so an empty filter set does not
      // produce `/api/products?&page=2`.
      const query = new URLSearchParams(params);
      query.set("page", String(next));
      query.set("limit", String(limit));
      const url = `/api/products?${query}`;
      const response = await fetch(url, {
        headers: { accept: "application/json" },
      });
      if (!response.ok) {
        const problem = (await response.json().catch(() => ({}))) as Problem;
        throw new Error(
          problem.title ?? `The request failed (${response.status}).`,
        );
      }
      const body = (await response.json()) as {
        items: ApiProduct[];
        page: PageInfo;
      };
      setItems((current) => [...current, ...body.items]);
      setPage(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {items.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((product) => (
            <li key={product.id}>
              <ProductCard product={toUiProduct(product)} />
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <p role="alert" className="mt-4 text-[11px] font-semibold text-sale">
          {error}
        </p>
      ) : null}

      {hasMore ? (
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={loadMore}
            disabled={pending}
            className="rounded-md bg-brand px-5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            {pending ? "Loading…" : error ? "Try again" : "Load more"}
          </button>
          <span aria-live="polite" className="text-[11px] text-muted">
            Showing {shown} of {total}
          </span>
        </div>
      ) : null}
    </>
  );
}
