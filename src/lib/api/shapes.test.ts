import { describe, expect, it } from "vitest";
import {
  categorySurfaces,
  rails,
  sorts,
  toApiProduct,
  toUiProduct,
  type ProductRow,
} from "@/lib/api/shapes";

const row: ProductRow = {
  id: "ts-1",
  brand: "Brand Name",
  name: "Soy Milk Original Unsweetened 300ml x 2x Pieces",
  emoji: "🥛",
  category_slug: "milks-and-dairies",
  rating: 5,
  reviews: 124,
  price_cents: 1600,
  old_price_cents: 2400,
  discount: 33,
  sold: 36,
  stock: 50,
  unit: "1 Box",
};

describe("toApiProduct", () => {
  it("wraps money as integer minor units with a currency", () => {
    const product = toApiProduct(row);
    expect(product.price).toEqual({ amount: 1600, currency: "USD" });
    expect(product.oldPrice).toEqual({ amount: 2400, currency: "USD" });
  });

  it("renames category_slug to the field name the contract uses", () => {
    expect(toApiProduct(row).category).toBe("milks-and-dairies");
    expect(toApiProduct(row)).not.toHaveProperty("category_slug");
  });

  it("keeps absent values as null rather than dropping the key", () => {
    // A client reading JSON can tell null from a typo; it cannot tell a
    // missing key from a field the server forgot to send.
    const plain = toApiProduct({
      ...row,
      old_price_cents: null,
      discount: null,
      unit: null,
    });
    expect(plain.oldPrice).toBeNull();
    expect(plain.discount).toBeNull();
    expect(plain.unit).toBeNull();
  });
});

describe("toUiProduct", () => {
  it("converts cents back to the dollars the components render", () => {
    const ui = toUiProduct(toApiProduct(row));
    expect(ui.price).toBe(16);
    expect(ui.oldPrice).toBe(24);
  });

  it("survives a cent value that has no exact float", () => {
    // 14.70 is the kind of price that becomes 14.699999999999999 if money is
    // ever stored as a float. Storing 1470 is what prevents it.
    const ui = toUiProduct(toApiProduct({ ...row, price_cents: 1470 }));
    expect(ui.price).toBe(14.7);
    expect(ui.price.toFixed(2)).toBe("14.70");
  });

  it("omits optional fields instead of setting them undefined", () => {
    // `Product` declares them optional; `ProductCard` branches on presence.
    const ui = toUiProduct(
      toApiProduct({ ...row, old_price_cents: null, discount: null, unit: null }),
    );
    expect("oldPrice" in ui).toBe(false);
    expect("discount" in ui).toBe(false);
    expect("unit" in ui).toBe(false);
  });

  it("carries the category through, which is what lets the tabs filter", () => {
    expect(toUiProduct(toApiProduct(row)).category).toBe("milks-and-dairies");
  });
});

describe("the enumerations the route handlers validate against", () => {
  it("lists exactly what src/lib/openapi.ts specifies", () => {
    expect(rails).toEqual(["top-savers", "best-sellers", "just-landing"]);
    expect(sorts).toEqual([
      "relevance",
      "price-asc",
      "price-desc",
      "rating",
      "sold",
    ]);
    expect(categorySurfaces).toEqual(["tiles", "menu", "tabs", "search"]);
  });
});
