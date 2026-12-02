import { describe, expect, it } from "vitest";
import { toSlug } from "@/lib/slug";

describe("toSlug", () => {
  it("lowercases and hyphenates a display name", () => {
    expect(toSlug("Fruits & Vegetables")).toBe("fruits-and-vegetables");
    expect(toSlug("Raw Meats")).toBe("raw-meats");
  });

  it("spells `&` as `and`, so the two spellings of one category agree", () => {
    // This is the whole reason the helper exists: `categories` says
    // "Milks and Dairies" and the tab strip says "Milks & Dairies".
    expect(toSlug("Milks & Dairies")).toBe(toSlug("Milks and Dairies"));
  });

  it("does not merge spellings that differ by more than punctuation", () => {
    // `Coffee & Teas` against `Coffees and Teas` — a plural, not punctuation.
    // The slug cannot fix this, which is why `scripts/seed.ts` carries an
    // explicit alias. If this ever starts passing as equal, delete the alias.
    expect(toSlug("Coffee & Teas")).not.toBe(toSlug("Coffees and Teas"));
  });

  it("collapses runs of punctuation and trims the ends", () => {
    expect(toSlug("  Breads &  Sweets!  ")).toBe("breads-and-sweets");
    expect(toSlug("Wines & Alcohol Drinks")).toBe("wines-and-alcohol-drinks");
  });

  it("is idempotent — slugging a slug changes nothing", () => {
    const once = toSlug("Grocery & Staples");
    expect(toSlug(once)).toBe(once);
  });
});
