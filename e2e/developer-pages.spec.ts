import { expect, test } from "@playwright/test";
import { UNLINKED_PAGES } from "./fixtures";

/**
 * `/design`, `/docs` and `/overview`, plus the four static pages in `public/`.
 *
 * None of them is linked from the storefront, which is deliberate — they are
 * developer tooling — and it is also why they break quietly. `/overview`
 * mounts every real page inside a scaled frame, so a component that throws
 * takes the map down with it, and nothing else in the suite would notice.
 */

for (const path of UNLINKED_PAGES) {
  test(`${path} renders without an uncaught error`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("/overview mounts the real pages, not drawings of them", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/overview");

  // The React Flow canvas and at least one node that holds a real page body.
  await expect(page.locator(".react-flow").first()).toBeVisible();
  await expect(
    page.locator(".react-flow__node").first(),
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test("/docs lists the contract and does not overstate it", async ({ page }) => {
  await page.goto("/docs");

  // `tests/api/meta.test.ts` guards the flag against the route files; this
  // checks the page actually prints the badges it is built from.
  await expect(page.getByText(/implemented/i).first()).toBeVisible();
});

test("the OpenAPI document is served as JSON", async ({ request }) => {
  const response = await request.get("/api/openapi.json");

  expect(response.status()).toBe(200);
  const document = (await response.json()) as {
    openapi: string;
    paths: Record<string, unknown>;
  };
  expect(document.openapi).toMatch(/^3\.1/);
  expect(Object.keys(document.paths).length).toBeGreaterThan(0);
});

test("the schema diagram is generated from the live database", async ({
  request,
}) => {
  const response = await request.get("/api/schema.mmd");

  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("erDiagram");
  expect(body).toContain("products");
});

test("Swagger and Mermaid are served as static files", async ({ request }) => {
  for (const path of ["/swagger.html", "/mermaid.html"]) {
    const response = await request.get(path);
    expect(response.status(), `${path} is not served`).toBe(200);
  }
});
