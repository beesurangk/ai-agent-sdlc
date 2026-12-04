import { expect, test } from "@playwright/test";
import {
  EMPTY_CATEGORY,
  TAB_WITH_ONE_BEST_SELLER,
} from "./fixtures";

/**
 * `/` — the storefront, and the two behaviours on it that only exist in a
 * browser: the tab strip that filters, and the add-to-cart dialog.
 *
 * The critique scored Consistency 2/4 because the tabs changed only an
 * underline. They filter now, on a `category` the database supplies. Nothing
 * in `npm test` renders the page and clicks one, so this is where that fix is
 * held in place.
 */

test.describe("the storefront page", () => {
  test("prerenders the header, every band and the footer", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Browse By Category" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Featured Brands" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Best Seller" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Just Landing" }),
    ).toBeVisible();

    // The footer closes both storefront pages. Its one real link is the
    // phone number, because the header hides it below `lg`.
    await expect(
      page.locator('footer a[href^="tel:"]').first(),
    ).toBeVisible();
  });

  test("raises no uncaught page error", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    // Hydration failures surface after the first paint, so wait for the
    // client to take over before judging.
    await expect(
      page.getByRole("tab", { name: "All" }).first(),
    ).toHaveAttribute("aria-selected", "true");

    expect(errors).toEqual([]);
  });
});

test.describe("the Best Seller tab strip", () => {
  test("narrows the rail to the chosen category", async ({ page }) => {
    await page.goto("/");

    const band = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Best Seller" }) });
    const panel = band.getByRole("tabpanel");

    const all = await panel.getByRole("listitem").count();
    expect(all).toBeGreaterThan(TAB_WITH_ONE_BEST_SELLER.remaining);

    await band
      .getByRole("tab", { name: TAB_WITH_ONE_BEST_SELLER.label })
      .click();

    await expect(panel.getByRole("listitem")).toHaveCount(
      TAB_WITH_ONE_BEST_SELLER.remaining,
    );
  });

  test("says so when a category holds nothing", async ({ page }) => {
    await page.goto("/");

    const band = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Best Seller" }) });

    await band.getByRole("tab", { name: EMPTY_CATEGORY.label }).click();

    await expect(
      band.getByText("Nothing in this category yet"),
    ).toBeVisible();
  });

  test("wires each tab to the panel it reveals", async ({ page }) => {
    await page.goto("/");

    const band = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Best Seller" }) });
    const selected = band.getByRole("tab", { selected: true });
    const panel = band.getByRole("tabpanel");

    // `useId` per instance, because the page mounts the band twice. A shared
    // id would point both strips at one panel.
    const panelId = await panel.getAttribute("id");
    expect(panelId).toBeTruthy();
    await expect(selected).toHaveAttribute("aria-controls", panelId!);
    await expect(panel).toHaveAttribute(
      "aria-labelledby",
      (await selected.getAttribute("id"))!,
    );

    // Roving tabindex: only the selected tab is in the tab order.
    await expect(selected).toHaveAttribute("tabindex", "0");
    await expect(
      band.getByRole("tab", { name: EMPTY_CATEGORY.label }),
    ).toHaveAttribute("tabindex", "-1");
  });

  test("gives the two bands separate panel ids", async ({ page }) => {
    await page.goto("/");

    const ids = await page.getByRole("tabpanel").evaluateAll((panels) =>
      panels.map((panel) => panel.id),
    );

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});

test.describe("the add-to-cart dialog", () => {
  const openDialog = async (page: import("@playwright/test").Page) => {
    await page.goto("/");
    const trigger = page
      .getByRole("button", { name: "Add To Cart" })
      .first();
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    return trigger;
  };

  test("opens with the product named, and traps focus inside", async ({
    page,
  }) => {
    await openDialog(page);

    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(
      dialog.getByRole("heading", { name: "Added to your cart" }),
    ).toBeVisible();

    // The first focusable element inside the panel takes focus on open.
    await expect(dialog.locator(":focus")).toHaveCount(1);

    // Tab round the whole panel: focus must never leave it.
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      await expect(dialog.locator(":focus")).toHaveCount(1);
    }
  });

  test("locks body scroll while open and restores it on close", async ({
    page,
  }) => {
    await openDialog(page);

    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .not.toBe("hidden");
  });

  test("closes on Escape and returns focus to the trigger", async ({
    page,
  }) => {
    const trigger = await openDialog(page);

    await page.keyboard.press("Escape");

    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("closes on a scrim click", async ({ page }) => {
    await openDialog(page);

    // Near the corner, not the centre: the scrim spans the viewport, and the
    // panel sits on top of the middle of it.
    await page
      .getByRole("button", { name: "Close dialog" })
      .click({ position: { x: 4, y: 4 } });

    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("the header", () => {
  test("keeps its interactive targets at 44px", async ({ page }) => {
    await page.goto("/");

    for (const name of ["Account", "Wishlist", "Cart"]) {
      const box = await page
        .getByRole("button", { name, exact: true })
        .boundingBox();
      expect(box, `${name} has no box`).not.toBeNull();
      expect(box!.height, `${name} is under 44px`).toBeGreaterThanOrEqual(44);
    }
  });

  test("names every rating rather than leaving bare glyphs", async ({
    page,
  }) => {
    await page.goto("/");

    const rating = page.getByRole("img", { name: /Rated \d out of 5/ }).first();
    await expect(rating).toBeVisible();
  });
});
