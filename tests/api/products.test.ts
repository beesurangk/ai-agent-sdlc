import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/products/route";
import type { ApiProduct, PageInfo } from "@/lib/api/shapes";

/**
 * Integration tests for `GET /api/products`.
 *
 * They call the real route handler with a real `Request` against the real
 * seeded SQLite file — no mocks. What is under test is the whole path a
 * browser takes: query string → validation → SQL → JSON.
 */

type ProductList = { items: ApiProduct[]; page: PageInfo };

async function get(query = ""): Promise<{ status: number; body: ProductList }> {
  const response = await GET(
    new Request(`http://localhost:3000/api/products${query}`),
  );
  return { status: response.status, body: await response.json() };
}

describe("GET /api/products", () => {
  it("returns the first page of the catalogue with page metadata", async () => {
    const { status, body } = await get();
    expect(status).toBe(200);
    expect(body.items).toHaveLength(6); // the documented default limit
    expect(body.page).toEqual({ page: 1, limit: 6, total: 16, hasMore: true });
  });

  it("gives every product the fields the contract requires", async () => {
    const { body } = await get("?limit=60");
    for (const product of body.items) {
      expect(product.price.currency).toBe("USD");
      expect(Number.isInteger(product.price.amount)).toBe(true);
      // The field `Product` never had, and the reason the tabs can filter.
      expect(product.category).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("filters by rail, which is how the homepage draws its three bands", async () => {
    const { body } = await get("?rail=top-savers&limit=60");
    expect(body.items).toHaveLength(4);
    expect(body.items.every((p) => p.id.startsWith("ts-"))).toBe(true);
  });

  it("filters by category", async () => {
    const { body } = await get("?category=raw-meats&limit=60");
    expect(body.items.map((p) => p.id).sort()).toEqual(["bs-2", "ts-2"]);
  });

  it("returns an empty page for a category with nothing in it", async () => {
    // Pet Foods exists and holds no products. An empty list is a valid
    // answer, not an error — the UI owes it an empty state.
    const { status, body } = await get("?category=pet-foods");
    expect(status).toBe(200);
    expect(body.items).toEqual([]);
    expect(body.page.total).toBe(0);
    expect(body.page.hasMore).toBe(false);
  });

  it("searches name and brand, case-insensitively", async () => {
    const byName = await get("?q=MILK&limit=60");
    expect(byName.body.items.map((p) => p.id).sort()).toEqual(["jl-5", "ts-1"]);

    const byBrand = await get("?q=martpury&limit=60");
    expect(byBrand.body.items.length).toBeGreaterThan(0);
    expect(byBrand.body.items.every((p) => p.brand === "MartPury")).toBe(true);
  });

  it("treats % and _ as characters, not wildcards", async () => {
    // Unescaped, `%` matches everything — a search for "100%" would return
    // the whole catalogue and look like it worked.
    const { body } = await get("?q=%25&limit=60");
    expect(body.page.total).toBeLessThan(16);
    expect(body.items.length).toBeGreaterThan(0);
    expect(
      body.items.every((p) => `${p.name} ${p.brand}`.includes("%")),
    ).toBe(true);

    const underscore = await get("?q=_&limit=60");
    expect(underscore.body.page.total).toBe(0);
  });

  it("combines a query with a category filter", async () => {
    const { body } = await get("?q=milk&category=milks-and-dairies&limit=60");
    expect(body.items.map((p) => p.id).sort()).toEqual(["jl-5", "ts-1"]);

    const mismatch = await get("?q=milk&category=raw-meats&limit=60");
    expect(mismatch.body.items).toEqual([]);
  });

  it("sorts by price in both directions", async () => {
    const asc = await get("?sort=price-asc&limit=60");
    const prices = asc.body.items.map((p) => p.price.amount);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    const desc = await get("?sort=price-desc&limit=60");
    expect(desc.body.items[0].price.amount).toBe(prices[prices.length - 1]);
  });

  it("sorts by rating and by units sold", async () => {
    const rated = await get("?sort=rating&limit=60");
    const ratings = rated.body.items.map((p) => p.rating);
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));

    const sold = await get("?sort=sold&limit=60");
    const counts = sold.body.items.map((p) => p.sold);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("keeps the curated order when nothing asks otherwise", async () => {
    // A rail that reorders itself is not the rail anyone designed.
    const { body } = await get("?rail=best-sellers&limit=60");
    expect(body.items.map((p) => p.id)).toEqual([
      "bs-1",
      "bs-2",
      "bs-3",
      "bs-4",
      "bs-5",
      "bs-6",
    ]);
  });

  it("pages without repeating or dropping a product", async () => {
    const first = await get("?limit=12");
    const second = await get("?limit=12&page=2");

    expect(first.body.page.hasMore).toBe(true);
    expect(second.body.items).toHaveLength(4);
    expect(second.body.page.hasMore).toBe(false);

    const ids = [...first.body.items, ...second.body.items].map((p) => p.id);
    expect(new Set(ids).size).toBe(16);
  });

  it("returns an empty page past the end rather than failing", async () => {
    const { status, body } = await get("?page=99");
    expect(status).toBe(200);
    expect(body.items).toEqual([]);
    expect(body.page.hasMore).toBe(false);
  });

  it("rejects an unknown rail or sort, naming the field", async () => {
    const response = await GET(
      new Request("http://localhost:3000/api/products?rail=nope&sort=cheapest"),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(body.errors.map((e: { field: string }) => e.field)).toEqual([
      "rail",
      "sort",
    ]);
    expect(body.instance).toContain("/api/products");
  });

  it("rejects a limit or page outside its documented range", async () => {
    const tooBig = await GET(
      new Request("http://localhost:3000/api/products?limit=1000"),
    );
    expect(tooBig.status).toBe(400);

    const zero = await GET(
      new Request("http://localhost:3000/api/products?page=0"),
    );
    expect(zero.status).toBe(400);

    const fractional = await GET(
      new Request("http://localhost:3000/api/products?limit=2.5"),
    );
    expect(fractional.status).toBe(400);
  });

  it("rejects an empty or oversized query string", async () => {
    const empty = await GET(
      new Request("http://localhost:3000/api/products?q="),
    );
    expect(empty.status).toBe(400);

    const huge = await GET(
      new Request(`http://localhost:3000/api/products?q=${"a".repeat(121)}`),
    );
    expect(huge.status).toBe(400);
  });

  it("does not let a query string reach SQL as SQL", async () => {
    const { status, body } = await get(
      `?q=${encodeURIComponent("'; DROP TABLE products; --")}`,
    );
    expect(status).toBe(200);
    expect(body.items).toEqual([]);

    // The table is still there afterwards.
    const after = await get("?limit=60");
    expect(after.body.page.total).toBe(16);
  });
});
