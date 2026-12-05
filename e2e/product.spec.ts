import { expect, test } from "@playwright/test";
import {
  coldMissingProductId,
  KNOWN_PRODUCT,
  MISSING_PRODUCT_ID,
} from "./fixtures";

/**
 * `/product/[id]` — prerendered for every id through `generateStaticParams`,
 * and the only route still reading `src/lib/data.ts` directly rather than
 * SQLite.
 *
 * The interactive parts are three client leaves: the gallery, the buy box and
 * the info tabs. Storybook renders each in isolation; nothing assembles them
 * on a real page until here.
 */

test.describe("a product page", () => {
  test("prerenders the product it was asked for", async ({ page }) => {
    await page.goto(`/product/${KNOWN_PRODUCT.id}`);

    await expect(
      page.getByRole("heading", { level: 1, name: KNOWN_PRODUCT.name }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", {
        name: `Rated ${KNOWN_PRODUCT.rating} out of 5`,
      }).first(),
    ).toBeVisible();
    await expect(
      page.getByText(`(${KNOWN_PRODUCT.reviews} reviews)`),
    ).toBeVisible();
  });

  test("carries the title into the document, not just the markup", async ({
    page,
  }) => {
    await page.goto(`/product/${KNOWN_PRODUCT.id}`);

    await expect(page).toHaveTitle(`${KNOWN_PRODUCT.name} — Farmart`);
  });

  test("walks back to the storefront through the breadcrumb", async ({
    page,
  }) => {
    await page.goto(`/product/${KNOWN_PRODUCT.id}`);

    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Home" })
      .click();

    await expect(page).toHaveURL("/");
    await expect(
      page.getByRole("heading", { name: "Best Seller" }),
    ).toBeVisible();
  });

  test("serves the not-found page for an id nothing matches", async ({
    page,
  }) => {
    await page.goto(`/product/${MISSING_PRODUCT_ID}`);

    // The framework's unstyled 404 — logged in CLAUDE.md as an open gap.
    // What must not regress is that the product page is not rendered with
    // empty data instead.
    await expect(page.getByText("This page could not be found")).toBeVisible();
    // Note the title: `generateMetadata` has a "Product not found — Farmart"
    // branch, and it never runs. `notFound()` replaces the whole document,
    // metadata included, so that branch is dead code.
    await expect(page).toHaveTitle("404: This page could not be found.");
  });

  /**
   * A known gap, kept failing on purpose.
   *
   * `notFound()` runs inside a route whose shell is already prerendered, so
   * on the **first** request for an id the status line is committed before it
   * fires: the body is the 404 page and the status says 200. Ask for the same
   * id again and the cached render answers 404 properly — which is why this
   * needs a fresh id every run. A visitor following a dead link takes the
   * cold path, and crawlers and uptime checks are told the product exists.
   *
   * `test.fail()` turns the suite red the day this is fixed.
   */
  test.fail(
    "known gap: a missing product answers 200 on the first request",
    async ({ page }) => {
      const response = await page.goto(`/product/${coldMissingProductId()}`);

      expect(response?.status()).toBe(404);
    },
  );

  test("answers 404 once the id has been rendered before", async ({ page }) => {
    const id = coldMissingProductId();

    await page.goto(`/product/${id}`);
    const second = await page.goto(`/product/${id}`);

    expect(second?.status()).toBe(404);
  });

  test("raises no uncaught page error once hydrated", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(`/product/${KNOWN_PRODUCT.id}`);
    await expect(page.getByRole("tab").first()).toBeVisible();

    expect(errors).toEqual([]);
  });
});

test.describe("the product info tabs", () => {
  test("swap the panel and keep it named", async ({ page }) => {
    await page.goto(`/product/${KNOWN_PRODUCT.id}`);

    const tabs = page.getByRole("tab");
    const count = await tabs.count();
    expect(count).toBeGreaterThan(1);

    const second = tabs.nth(1);
    await second.click();

    await expect(second).toHaveAttribute("aria-selected", "true");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "false");

    const panelId = await second.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    await expect(page.locator(`#${panelId}`)).toBeVisible();
  });
});

test.describe("the buy box", () => {
  test("keeps the quantity at or above one", async ({ page }) => {
    await page.goto(`/product/${KNOWN_PRODUCT.id}`);

    const decrease = page
      .getByRole("button", { name: "Decrease quantity" })
      .first();
    const increase = page
      .getByRole("button", { name: "Increase quantity" })
      .first();
    const readout = page.locator('[aria-live="polite"]').first();

    await expect(readout).toHaveText("1");
    await decrease.click();
    await expect(readout).toHaveText("1");

    await increase.click();
    await expect(readout).toHaveText("2");
  });
});
