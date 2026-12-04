import { expect, test, type Page } from "@playwright/test";
import {
  QUERY_WITH_NO_HITS,
  QUERY_WITH_TWO_HITS,
  SEARCH_PAGE_SIZE,
  TOTAL_PRODUCTS,
} from "./fixtures";

/**
 * `/search` — the only page with a client call, and the only one that claims
 * to work without JavaScript.
 *
 * Both claims are made in prose in `CLAUDE.md` and in the component's own
 * comments, and neither is checked anywhere else: the backend tests call
 * `listProducts` directly, and the Storybook project renders `SearchBody`
 * with props rather than paging it.
 */

/**
 * One list item per product card. Counted by the link it contains rather than
 * by a class, because the grid's classes are layout and change freely. The
 * category chips are links too, but they point at `/search`.
 */
const productCards = (page: Page) =>
  page.locator("li").filter({ has: page.locator('a[href^="/product/"]') });

test.describe("searching from the header", () => {
  test("submits the plain GET form and shows the matches", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel("Search products").fill(QUERY_WITH_TWO_HITS.term);
    await page.getByRole("button", { name: "Search" }).click();

    await expect(page).toHaveURL(/\/search\?/);
    await expect(
      page.getByRole("heading", {
        name: `Results for “${QUERY_WITH_TWO_HITS.term}”`,
      }),
    ).toBeVisible();
    await expect(
      page.getByText(`${QUERY_WITH_TWO_HITS.hits} products`),
    ).toBeVisible();
  });
});

test.describe("the results page", () => {
  test("renders the first page server-side and counts the whole catalogue", async ({
    page,
  }) => {
    await page.goto("/search");

    await expect(
      page.getByRole("heading", { name: "All products" }),
    ).toBeVisible();
    await expect(page.getByText(`${TOTAL_PRODUCTS} products`)).toBeVisible();
    await expect(productCards(page)).toHaveCount(SEARCH_PAGE_SIZE);
    await expect(
      page.getByText(`Showing ${SEARCH_PAGE_SIZE} of ${TOTAL_PRODUCTS}`),
    ).toBeVisible();
  });

  test("pages the rest in through GET /api/products", async ({ page }) => {
    await page.goto("/search");

    await expect(productCards(page)).toHaveCount(SEARCH_PAGE_SIZE);

    const request = page.waitForRequest(
      (candidate) =>
        candidate.url().includes("/api/products") &&
        candidate.url().includes("page=2"),
    );
    await page.getByRole("button", { name: "Load more" }).click();
    await request;

    await expect(productCards(page)).toHaveCount(TOTAL_PRODUCTS);
    // Everything is loaded, so the button retires rather than paging past
    // the end.
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("renders the API's problem title and offers the request again", async ({
    page,
  }) => {
    await page.goto("/search");

    // The route answers RFC 9457 problems; the button is specified to show
    // the `title` rather than failing silently.
    await page.route("**/api/products**", async (route) =>
      route.fulfill({
        status: 500,
        contentType: "application/problem+json",
        body: JSON.stringify({
          type: "about:blank",
          title: "The catalogue is unavailable",
          status: 500,
        }),
      }),
    );

    await page.getByRole("button", { name: "Load more" }).click();

    // Scoped to `main`: Next's own route announcer is also `role="alert"`.
    await expect(page.locator("main").getByRole("alert")).toHaveText(
      "The catalogue is unavailable",
    );
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  });

  test("shows the empty state when nothing matches", async ({ page }) => {
    await page.goto(`/search?q=${encodeURIComponent(QUERY_WITH_NO_HITS)}`);

    await expect(page.getByText("0 products")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: `Nothing matched “${QUERY_WITH_NO_HITS}”`,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Browse everything" }),
    ).toBeVisible();
    await expect(productCards(page)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
  });

  test("falls back to relevance on an unknown sort rather than failing", async ({
    page,
  }) => {
    // Strictness belongs to the API; a person editing the URL still gets
    // results.
    await page.goto("/search?sort=not-a-sort");

    await expect(page.getByText(`${TOTAL_PRODUCTS} products`)).toBeVisible();
    await expect(page.locator("#search-sort")).toHaveValue("relevance");
  });

  test("sorts by price, cheapest first", async ({ page }) => {
    await page.goto("/search?sort=price-asc");
    await expect(productCards(page)).toHaveCount(SEARCH_PAGE_SIZE);

    const prices = await page
      .locator("main .text-sale")
      .evaluateAll((nodes) =>
        nodes
          .map((node) => Number(node.textContent?.replace(/[^0-9.]/g, "")))
          .filter((value) => Number.isFinite(value) && value > 0),
      );

    expect(prices.length).toBeGreaterThan(1);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });
});

test.describe("the category chips", () => {
  test("filter by a real URL, not by client state", async ({ page }) => {
    await page.goto("/search");

    await page.getByRole("link", { name: /^Raw Meats/ }).click();

    await expect(page).toHaveURL(/category=raw-meats/);
    await expect(page.getByRole("heading", { name: "Raw Meats" })).toBeVisible();
    await expect(page.getByText(/in Raw Meats/)).toBeVisible();
  });
});

/**
 * What actually happens with scripting off, which is not what the repo says.
 *
 * `CLAUDE.md` claims "Everything on the first screen works with scripting
 * off" for `/search`. The storefront keeps that promise — it is fully static.
 * `/search` does not: it is partially prerendered, so only the header, the
 * footer and the "Searching…" fallback are in the prerendered shell. The
 * results are streamed into a Suspense boundary **hidden**, and the script
 * that reveals them never runs. The markup is in the document; the reader
 * sees a spinner that never resolves.
 *
 * These tests record both halves: what survives, and the gap, kept failing on
 * purpose with `test.fail()` so the suite turns red the day it is fixed.
 */
test.describe("with JavaScript turned off", () => {
  test.use({ javaScriptEnabled: false });

  test("the storefront is fully usable", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Best Seller" }),
    ).toBeVisible();
    await expect(productCards(page).first()).toBeVisible();
    await expect(productCards(page)).toHaveCount(TOTAL_PRODUCTS);
  });

  test("the header's search form is a plain GET and navigates", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByLabel("Search products").fill(QUERY_WITH_TWO_HITS.term);
    await page.getByRole("button", { name: "Search" }).click();

    // The form needs no scripting: the query reaches the URL.
    await expect(page).toHaveURL(/\/search\?.*q=British\+Beef/);
  });

  test("the shell around the results still renders", async ({ page }) => {
    await page.goto("/search");

    await expect(page.getByLabel("Search products")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });

  test("the matching products are in the delivered HTML, but hidden", async ({
    page,
  }) => {
    await page.goto(`/search?q=${encodeURIComponent(QUERY_WITH_TWO_HITS.term)}`);

    // The server did the work and streamed the right markup …
    await expect(productCards(page)).toHaveCount(QUERY_WITH_TWO_HITS.hits);
    // … into a hidden container only the client script empties.
    await expect(productCards(page).first()).toBeHidden();
    await expect(page.getByText("Searching…")).toBeVisible();
  });

  test.fail(
    "known gap: /search shows no results without scripting",
    async ({ page }) => {
      await page.goto("/search");

      await expect(productCards(page).first()).toBeVisible();
      await expect(page.getByText(`${TOTAL_PRODUCTS} products`)).toBeVisible();
      await expect(page.getByText("Searching…")).toBeHidden();
    },
  );

  test.fail(
    "known gap: the sort form cannot be reached without scripting",
    async ({ page }) => {
      await page.goto("/search");

      // A short timeout on purpose: the control is hidden, so the wait would
      // otherwise run out the whole test budget, and an exhausted budget is
      // reported as a timeout rather than as the expected failure.
      await page
        .locator("#search-sort")
        .selectOption("price-desc", { timeout: 3_000 });
      await page
        .getByRole("button", { name: "Apply" })
        .click({ timeout: 3_000 });

      await expect(page).toHaveURL(/sort=price-desc/);
    },
  );
});

test.describe("the sort form, with scripting", () => {
  test("submits as a GET and keeps the choice in the URL", async ({ page }) => {
    await page.goto("/search");

    await page.locator("#search-sort").selectOption("price-desc");
    await page.getByRole("button", { name: "Apply" }).click();

    await expect(page).toHaveURL(/sort=price-desc/);
    await expect(page.locator("#search-sort")).toHaveValue("price-desc");
    await expect(productCards(page)).toHaveCount(SEARCH_PAGE_SIZE);
  });
});
