/**
 * Builds `data/farmart.db` from `src/lib/data.ts`.
 *
 * The mock catalogue stays the source of truth — it is still what Storybook
 * and the `/overview` previews render — and this script is the one place that
 * turns it into rows. Dropping and recreating every table each run keeps it
 * idempotent, so `npm run db:seed` is always safe and the database is never
 * committed.
 *
 * Run with plain Node (`node scripts/seed.ts`): Node strips the types, and
 * `node:sqlite` means no native dependency to build.
 *
 * The file lands in `node_modules/.cache/` rather than in the repo, because
 * Turbopack's dev watcher counts a file read during render as a dependency of
 * the page: a database under `data/` makes every request invalidate the page
 * that just read it, and the dev server recompiles in a loop. Set
 * `FARMART_DB_PATH` to put it somewhere you can open with a GUI.
 *
 * Two things the mock data does not have, added here because the API contract
 * requires them:
 *
 * - **`category` on every product.** `Product` has no category field, which is
 *   why 14 tabs on the storefront filter nothing. The mapping below is the
 *   missing data, assigned by hand for all 16 products.
 * - **Money as integer minor units.** `16.0` becomes `1600`, so no float
 *   rounding ever reaches a price.
 */

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DEFAULT_DB_PATH } from "../src/lib/db/path.ts";
import {
  bestSellerTabs,
  bestSellers,
  categories,
  featuredBrands,
  justLanding,
  shopByCategory,
  topSavers,
  type Product,
} from "../src/lib/data.ts";
import { toSlug } from "../src/lib/slug.ts";

const DB_PATH = resolve(process.env.FARMART_DB_PATH ?? DEFAULT_DB_PATH);

/** The field `Product` is missing. Hand-assigned, because nothing can infer it. */
const productCategory: Record<string, string> = {
  "ts-1": "Milks and Dairies",
  "ts-2": "Raw Meats",
  "ts-3": "Breads & Sweets",
  "ts-4": "Grocery & Staples",
  "bs-1": "Biscuits & Snacks",
  "bs-2": "Raw Meats",
  "bs-3": "Fruits & Vegetables",
  "bs-4": "Coffees and Teas",
  "bs-5": "Biscuits & Snacks",
  "bs-6": "Grocery & Staples",
  "jl-1": "Grocery & Staples",
  "jl-2": "Frozen Seafoods",
  "jl-3": "Grocery & Staples",
  "jl-4": "Grocery & Staples",
  "jl-5": "Milks and Dairies",
  "jl-6": "Grocery & Staples",
};

/**
 * Spellings that are the same category and do not slug to the same string.
 * `Milks & Dairies` / `Milks and Dairies` merge on their own; `Coffee & Teas`
 * and `Coffees and Teas` differ by a plural, so the alias is written out.
 */
const categoryAlias: Record<string, string> = {
  "Coffee & Teas": "Coffees and Teas",
};

const canonicalName = (name: string) => categoryAlias[name] ?? name;

/** Which surface shows which category, and in what order. */
const tabNames = bestSellerTabs
  .filter((tab) => tab !== "All")
  .map(canonicalName);

const SCHEMA = `
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS brands;
DROP TABLE IF EXISTS promotions;

CREATE TABLE categories (
  slug       TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  emoji      TEXT NOT NULL DEFAULT '',
  position   INTEGER NOT NULL,
  in_tiles   INTEGER NOT NULL DEFAULT 0,
  in_menu    INTEGER NOT NULL DEFAULT 0,
  in_tabs    INTEGER NOT NULL DEFAULT 0,
  in_search  INTEGER NOT NULL DEFAULT 0,
  featured   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id              TEXT PRIMARY KEY,
  rail            TEXT NOT NULL CHECK (rail IN ('top-savers','best-sellers','just-landing')),
  position        INTEGER NOT NULL,
  brand           TEXT NOT NULL,
  name            TEXT NOT NULL,
  emoji           TEXT NOT NULL,
  category_slug   TEXT NOT NULL REFERENCES categories(slug),
  rating          REAL NOT NULL,
  reviews         INTEGER NOT NULL,
  price_cents     INTEGER NOT NULL,
  old_price_cents INTEGER,
  discount        INTEGER,
  sold            INTEGER NOT NULL,
  stock           INTEGER NOT NULL,
  unit            TEXT
);

CREATE INDEX products_category ON products (category_slug);
CREATE INDEX products_rail ON products (rail, position);

CREATE TABLE brands (
  label    TEXT PRIMARY KEY,
  title    TEXT NOT NULL,
  emoji    TEXT NOT NULL,
  tone     TEXT NOT NULL,
  href     TEXT,
  position INTEGER NOT NULL
);

CREATE TABLE promotions (
  id         TEXT PRIMARY KEY,
  placement  TEXT NOT NULL,
  headline   TEXT NOT NULL,
  body       TEXT,
  cta_label  TEXT,
  cta_href   TEXT,
  emoji      TEXT,
  ends_at    TEXT,
  position   INTEGER NOT NULL
);
`;

function seed() {
  mkdirSync(dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);

  // ---- categories -------------------------------------------------------
  // The union of the three lists, in the order the mega-menu uses, with flags
  // recording which surface shows which.
  const emojiByName = new Map(categories.map((c) => [c.name, c.emoji]));
  const tileNames = categories.map((c) => c.name);
  // Deduplicate by **slug**, not by name: `Coffee & Teas` and
  // `Coffees and Teas` are the same category spelled two ways, and the whole
  // point of the slug is that the database says so. The mega-menu's spelling
  // wins, because it is the longest list.
  const canonical = new Map<string, string>();
  for (const name of [...shopByCategory, ...tileNames, ...tabNames]) {
    const slug = toSlug(name);
    if (!canonical.has(slug)) canonical.set(slug, name);
  }
  const names = [...canonical.values()];

  const insertCategory = db.prepare(`
    INSERT INTO categories
      (slug, name, emoji, position, in_tiles, in_menu, in_tabs, in_search, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  names.forEach((name, i) => {
    insertCategory.run(
      toSlug(name),
      name,
      emojiByName.get(name) ?? "🛒",
      i,
      tileNames.includes(name) ? 1 : 0,
      shopByCategory.includes(name) ? 1 : 0,
      // The tab strip spells two categories differently; match on slug so
      // `Coffee & Teas` and `Coffees and Teas` are one row, not two.
      tabNames.some((tab) => toSlug(tab) === toSlug(name)) ? 1 : 0,
      shopByCategory.includes(name) ? 1 : 0,
      // The highlighted tile is the second one, hardcoded in the band today.
      tileNames[1] === name ? 1 : 0,
    );
  });

  // ---- products ---------------------------------------------------------
  const insertProduct = db.prepare(`
    INSERT INTO products
      (id, rail, position, brand, name, emoji, category_slug, rating, reviews,
       price_cents, old_price_cents, discount, sold, stock, unit)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rails: [string, Product[]][] = [
    ["top-savers", topSavers],
    ["best-sellers", bestSellers],
    ["just-landing", justLanding],
  ];

  const cents = (value: number) => Math.round(value * 100);

  for (const [rail, products] of rails) {
    products.forEach((product, i) => {
      const categoryName = productCategory[product.id];
      if (!categoryName) {
        throw new Error(`No category mapped for product ${product.id}`);
      }
      insertProduct.run(
        product.id,
        rail,
        i,
        product.brand,
        product.name,
        product.emoji,
        toSlug(categoryName),
        product.rating,
        product.reviews,
        cents(product.price),
        product.oldPrice === undefined ? null : cents(product.oldPrice),
        product.discount ?? null,
        product.sold,
        product.stock,
        product.unit ?? null,
      );
    });
  }

  // ---- brands -----------------------------------------------------------
  // `tone` is a hex value on both sides: an API has no business shipping
  // Tailwind class names, and a colour from the database could not be one
  // anyway — the scanner only generates classes it can see in source.
  const insertBrand = db.prepare(`
    INSERT INTO brands (label, title, emoji, tone, href, position)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  featuredBrands.forEach((brand, i) => {
    const hex = /#[0-9a-fA-F]{6}/.exec(brand.tone)?.[0];
    if (!hex) throw new Error(`Brand ${brand.label} has no hex in "${brand.tone}"`);
    insertBrand.run(brand.label, brand.title, brand.emoji, hex, null, i);
  });

  // ---- promotions -------------------------------------------------------
  // Read out of `hero.tsx` and `top-saver-today.tsx`, which hold this copy as
  // markup today. `ends_at` is the field the countdown pill never had.
  const insertPromotion = db.prepare(`
    INSERT INTO promotions
      (id, placement, headline, body, cta_label, cta_href, emoji, ends_at, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const promotions = [
    {
      id: "hero-summer-juice",
      placement: "hero",
      headline: "Active Summer With\nJuice Milk 300ml",
      body: "New arrivals with natural fruits, pure milk, sweetest for summer.",
      ctaLabel: "Shop Now",
      ctaHref: null,
      emoji: "🧃",
      endsAt: null,
    },
    {
      id: "hero-side-sale",
      placement: "hero-side",
      headline: "20% SALE OFF",
      body: "Synthetic seeds\nNet 2.0 OZ",
      ctaLabel: "Shop Now",
      ctaHref: null,
      emoji: "🥡",
      endsAt: null,
    },
    {
      id: "top-saver-countdown",
      placement: "top-saver",
      headline: "Top Saver Today",
      body: null,
      ctaLabel: null,
      ctaHref: null,
      emoji: "⏱",
      // Fixed, not "now + 8 hours": `cacheComponents` fails the build on an
      // unstable value during prerender, and a seed that changes every run
      // would be exactly that.
      endsAt: "2026-12-31T23:59:59.000Z",
    },
  ];

  promotions.forEach((promotion, i) => {
    insertPromotion.run(
      promotion.id,
      promotion.placement,
      promotion.headline,
      promotion.body,
      promotion.ctaLabel,
      promotion.ctaHref,
      promotion.emoji,
      promotion.endsAt,
      i,
    );
  });

  const count = (table: string) =>
    (db.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n;

  console.log(
    `Seeded ${DB_PATH}: ${count("categories")} categories, ` +
      `${count("products")} products, ${count("brands")} brands, ` +
      `${count("promotions")} promotions`,
  );
  db.close();
}

seed();
