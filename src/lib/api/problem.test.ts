import { describe, expect, it } from "vitest";
import { badRequest, problem } from "@/lib/api/problem";

describe("problem", () => {
  it("answers with the problem+json media type, not plain json", async () => {
    const response = problem({
      status: 404,
      slug: "product-not-found",
      title: "Product not found",
    });
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
  });

  it("builds a dereferenceable type URI from the slug", async () => {
    const body = await problem({
      status: 409,
      slug: "out-of-stock",
      title: "Not enough stock",
    }).json();
    expect(body.type).toBe("https://farmart.example/problems/out-of-stock");
    expect(body.status).toBe(409);
  });

  it("leaves out the optional members rather than sending nulls", async () => {
    const body = await problem({
      status: 400,
      slug: "invalid-query",
      title: "Bad query",
    }).json();
    expect(Object.keys(body).sort()).toEqual(["status", "title", "type"]);
  });

  it("carries field errors and the instance when given them", async () => {
    const body = await problem({
      status: 422,
      slug: "unprocessable",
      title: "Validation failed",
      detail: "quantity is out of range",
      instance: "/api/cart/items",
      errors: [{ field: "quantity", message: "Must be at least 1." }],
    }).json();
    expect(body.instance).toBe("/api/cart/items");
    expect(body.errors).toEqual([
      { field: "quantity", message: "Must be at least 1." },
    ]);
  });
});

describe("badRequest", () => {
  it("names every rejected field, because 400 alone tells a client nothing", async () => {
    const response = badRequest("/api/products?rail=nope", [
      { field: "rail", message: "Must be one of …" },
      { field: "limit", message: "Must be an integer between 1 and 60." },
    ]);
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.errors.map((e: { field: string }) => e.field)).toEqual([
      "rail",
      "limit",
    ]);
    expect(body.instance).toBe("/api/products?rail=nope");
  });
});
