import { expect, test } from "@playwright/test";
import { TOTAL_PRODUCTS } from "./fixtures";

/**
 * The HTTP routes, over real HTTP.
 *
 * `tests/api/*` already calls these handlers with a constructed `Request`, so
 * the query behaviour is covered and is not repeated. What a handler test
 * cannot see is the server in front of it: the status line, the headers Next
 * attaches, and whether a route that prerenders a page can still be reached
 * dynamically. That is all this file checks.
 */

test("GET /api/products answers the catalogue over HTTP", async ({
  request,
}) => {
  const response = await request.get("/api/products?limit=6");

  expect(response.status()).toBe(200);
  const body = (await response.json()) as {
    items: unknown[];
    page: { total: number; limit: number; hasMore: boolean };
  };
  expect(body.items).toHaveLength(6);
  expect(body.page.total).toBe(TOTAL_PRODUCTS);
  expect(body.page.hasMore).toBe(true);
});

test("a rejected parameter comes back as an RFC 9457 problem", async ({
  request,
}) => {
  const response = await request.get("/api/products?rail=not-a-rail");

  expect(response.status()).toBe(400);
  // The media type is the half a handler test cannot assert: a 400 with
  // `application/json` is not a problem document.
  expect(response.headers()["content-type"]).toContain(
    "application/problem+json",
  );

  const problem = (await response.json()) as {
    title: string;
    status: number;
    errors?: { field: string }[];
  };
  expect(problem.status).toBe(400);
  expect(problem.errors?.map((error) => error.field)).toContain("rail");
});

test("money crosses the wire as integer minor units", async ({ request }) => {
  const response = await request.get("/api/products?limit=1");
  const body = (await response.json()) as {
    items: { price: { amount: number; currency: string } }[];
  };

  const { amount, currency } = body.items[0].price;
  expect(Number.isInteger(amount)).toBe(true);
  expect(currency).toBe("USD");
});

test("every product carries the category the contract requires", async ({
  request,
}) => {
  const response = await request.get(`/api/products?limit=${TOTAL_PRODUCTS}`);
  const body = (await response.json()) as { items: { category: string }[] };

  expect(body.items).toHaveLength(TOTAL_PRODUCTS);
  for (const item of body.items) {
    expect(item.category, JSON.stringify(item)).toBeTruthy();
  }
});

test("the contract-only cart operations are still not served", async ({
  request,
}) => {
  // `src/lib/openapi.ts` flags these `x-implemented: false`, and `/docs`
  // prints that badge. A route appearing here without the flag changing makes
  // the documentation lie.
  const response = await request.get("/api/cart");

  expect(response.status()).toBe(404);
});

test("GET /api/hello still answers, since the contract says it does", async ({
  request,
}) => {
  const response = await request.get("/api/hello");

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ message: "Hello World" });
});
