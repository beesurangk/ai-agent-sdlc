import { describe, expect, it } from "vitest";
import { getStorefrontData } from "@/lib/storefront";
import { storefrontFixture } from "@/lib/fixtures";
import { listCategories } from "@/lib/db/queries";

/**
 * The homepage's data, assembled from SQLite exactly as `src/app/page.tsx`
 * does it. This is the half of the backend that never goes over HTTP: server
 * components call the query layer directly, so if it is not tested here it is
 * not tested at all.
 */
describe("getStorefrontData", () => {
  const data = getStorefrontData();

  it("fills every band the page renders", () => {
    expect(data.hero.headline).toContain("Juice Milk");
    expect(data.heroSide.headline).toBe("20% SALE OFF");
    expect(data.categories).toHaveLength(8);
    expect(data.brands).toHaveLength(4);
    expect(data.topSavers).toHaveLength(4);
    expect(data.bestSellers).toHaveLength(6);
    expect(data.justLanding).toHaveLength(6);
    expect(data.tabs.length).toBeGreaterThan(0);
  });

  it("hands the bands dollars, not cents", () => {
    // The wire format is minor units; `ProductCard` renders `$16.00`.
    expect(data.topSavers[0].price).toBe(16);
    expect(data.topSavers[0].oldPrice).toBe(24);
  });

  it("gives the tabbed bands a category on every product", () => {
    for (const product of [...data.bestSellers, ...data.justLanding]) {
      expect(product.category).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("only offers tabs that name a real category", () => {
    const slugs = new Set(listCategories().map((category) => category.slug));
    for (const tab of data.tabs) {
      expect(slugs.has(tab.slug), `${tab.slug} is not a category`).toBe(true);
    }
  });

  it("marks exactly one category tile as featured", () => {
    expect(data.categories.filter((category) => category.featured)).toHaveLength(
      1,
    );
  });

  it("links every tile to a search that can return something", () => {
    // The tiles link to /search?category=<slug>; a slug the search cannot
    // resolve would be a dead end dressed as a filter.
    const slugs = new Set(listCategories().map((category) => category.slug));
    for (const tile of data.categories) {
      expect(slugs.has(tile.slug)).toBe(true);
    }
  });
});

/**
 * Storybook and the `/overview` previews cannot open a database, so they
 * render from `src/lib/fixtures.ts`. If the fixture drifts from the real
 * shape, every story keeps passing while showing something the app never
 * produces — which is the failure mode this test exists to catch.
 */
describe("the Storybook fixture matches what the database produces", () => {
  const live = getStorefrontData();

  it("has the same keys", () => {
    expect(Object.keys(storefrontFixture).sort()).toEqual(
      Object.keys(live).sort(),
    );
  });

  it("describes products with the same fields", () => {
    const fixture = storefrontFixture.bestSellers[0];
    const real = live.bestSellers[0];
    expect(Object.keys(fixture).sort()).toEqual(Object.keys(real).sort());
  });

  it("describes categories and tabs with the same fields", () => {
    expect(Object.keys(storefrontFixture.categories[0]).sort()).toEqual(
      Object.keys(live.categories[0]).sort(),
    );
    expect(Object.keys(storefrontFixture.tabs[0]).sort()).toEqual(
      Object.keys(live.tabs[0]).sort(),
    );
  });

  it("uses hex tones on brands, like the database", () => {
    for (const brand of storefrontFixture.brands) {
      expect(brand.tone).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
