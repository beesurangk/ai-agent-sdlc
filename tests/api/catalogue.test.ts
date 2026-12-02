import { describe, expect, it } from "vitest";
import { GET as getCategories } from "@/app/api/categories/route";
import { GET as getBrands } from "@/app/api/brands/route";
import { GET as getPromotions } from "@/app/api/promotions/route";
import type { ApiBrand, ApiCategory, ApiPromotion } from "@/lib/api/shapes";

const json = async <T>(response: Response): Promise<T> => response.json();
const request = (path: string) => new Request(`http://localhost:3000${path}`);

describe("GET /api/categories", () => {
  it("returns one list where the mock data had three", async () => {
    const { items } = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories")),
    );
    expect(items).toHaveLength(10);
    expect(new Set(items.map((c) => c.slug)).size).toBe(10);
  });

  it("has no duplicate category under two spellings", async () => {
    const { items } = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories")),
    );
    // `Coffee & Teas` and `Coffees and Teas` were two entries in two lists.
    // The seed aliases them, so exactly one survives.
    const coffee = items.filter((c) => c.slug.startsWith("coffee"));
    expect(coffee).toHaveLength(1);
    expect(coffee[0].slug).toBe("coffees-and-teas");
  });

  it("counts the products in each category, and they add up", async () => {
    const { items } = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories")),
    );
    const total = items.reduce((sum, c) => sum + c.productCount, 0);
    expect(total).toBe(16);
    // Pet Foods is a real category with nothing in it — the empty state the
    // tab strip now renders depends on this being true, not on an error.
    expect(items.find((c) => c.slug === "pet-foods")?.productCount).toBe(0);
  });

  it("narrows to what each surface shows", async () => {
    const tiles = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories?surface=tiles")),
    );
    const menu = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories?surface=menu")),
    );
    const tabs = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories?surface=tabs")),
    );

    expect(tiles.items).toHaveLength(8); // the grid is 8 columns at lg
    expect(menu.items).toHaveLength(10);
    expect(tabs.items.length).toBeGreaterThan(0);

    // Every surface draws from the same rows, so every subset is a subset.
    const all = new Set(menu.items.map((c) => c.slug));
    for (const subset of [tiles.items, tabs.items]) {
      expect(subset.every((c) => all.has(c.slug))).toBe(true);
    }
  });

  it("marks exactly one tile as featured", async () => {
    const { items } = await json<{ items: ApiCategory[] }>(
      await getCategories(request("/api/categories?surface=tiles")),
    );
    expect(items.filter((c) => c.featured)).toHaveLength(1);
  });

  it("rejects an unknown surface", async () => {
    const response = await getCategories(
      request("/api/categories?surface=sidebar"),
    );
    expect(response.status).toBe(400);
    expect((await response.json()).errors[0].field).toBe("surface");
  });
});

describe("GET /api/brands", () => {
  it("returns the four cards in display order", async () => {
    const { items } = await json<{ items: ApiBrand[] }>(await getBrands());
    expect(items.map((b) => b.label)).toEqual([
      "SNACKSHUB",
      "TEA JOY",
      "SODA BRAND",
      "FARMART",
    ]);
  });

  it("ships a colour, not a Tailwind class", async () => {
    // `bg-[#6a4b9a]` over the wire would make the API a client of the
    // styling system — and a dynamic class never reaches the CSS anyway.
    const { items } = await json<{ items: ApiBrand[] }>(await getBrands());
    for (const brand of items) {
      expect(brand.tone).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});

describe("GET /api/promotions", () => {
  it("returns every placement the storefront renders", async () => {
    const { items } = await json<{ items: ApiPromotion[] }>(
      await getPromotions(request("/api/promotions")),
    );
    expect(items.map((p) => p.placement)).toEqual([
      "hero",
      "hero-side",
      "top-saver",
    ]);
  });

  it("filters by placement", async () => {
    const { items } = await json<{ items: ApiPromotion[] }>(
      await getPromotions(request("/api/promotions?placement=hero")),
    );
    expect(items).toHaveLength(1);
    expect(items[0].headline).toContain("Juice Milk");
  });

  it("gives the countdown something to count to", async () => {
    const { items } = await json<{ items: ApiPromotion[] }>(
      await getPromotions(request("/api/promotions?placement=top-saver")),
    );
    const endsAt = items[0].endsAt;
    expect(endsAt).not.toBeNull();
    expect(Number.isNaN(Date.parse(endsAt as string))).toBe(false);
  });

  it("keeps endsAt stable between calls", async () => {
    // A value computed per request ("now + 8 hours") would fail the build:
    // cacheComponents rejects an unstable value during prerender.
    const read = async () =>
      (
        await json<{ items: ApiPromotion[] }>(
          await getPromotions(request("/api/promotions?placement=top-saver")),
        )
      ).items[0].endsAt;
    expect(await read()).toBe(await read());
  });

  it("rejects an unknown placement", async () => {
    const response = await getPromotions(
      request("/api/promotions?placement=footer"),
    );
    expect(response.status).toBe(400);
  });
});
