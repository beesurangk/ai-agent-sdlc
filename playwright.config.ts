import { defineConfig, devices } from "@playwright/test";

/**
 * The end-to-end layer, and the third kind of test in the repo.
 *
 * `npm test` already runs two Vitest projects — `backend`, which calls the
 * route handlers with a real `Request` against a real seeded database, and
 * `storybook`, which renders every story headlessly. Neither one loads a
 * page. Everything between the route handler and the pixel is unguarded:
 * hydration, a tab strip that filters in the browser, a dialog's focus trap,
 * a "Load more" button that pages through the HTTP API, and the claim that
 * `/search` works with scripting off.
 *
 * That is what these tests cover, and nothing else. A behaviour a Vitest test
 * already proves is not repeated here: an end-to-end test costs a build and a
 * browser, so it earns its place only by covering what a unit test cannot
 * reach.
 *
 * **The server is a production build, not `next dev`.** `cacheComponents`
 * decides what prerenders at build time, so a dev server would test a
 * different application from the one that ships, and Turbopack's recompiles
 * would make the timings flaky. `prebuild` seeds the catalogue, so the data
 * under test is the data the seed produces.
 *
 * Run with `npm run test:e2e`. Playwright is not part of `npm test`: it needs
 * a build and a browser, and the verification loop in `CLAUDE.md` stays fast.
 *
 * **Do not run `npm init playwright@latest` here.** It overwrites this file
 * with its template — no `baseURL`, no `webServer`, port 3000 — and every
 * test then fails for want of an origin. It also writes a GitHub workflow
 * that runs Playwright alone, and scaffolds examples into `tests/`, which
 * belongs to Vitest.
 */

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  // `tests/**` belongs to Vitest; the two runners must never collect each
  // other's files. The extension is the boundary: `*.spec.ts` here,
  // `*.test.ts` there.
  testMatch: /.*\.spec\.ts/,
  fullyParallel: true,
  // A committed `test.only` would silently shrink the suite on CI.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  // Two engines, so an engine-specific break is caught rather than
  // discovered by a visitor. WebKit needs `npx playwright install webkit`
  // once; Chromium arrives with the Storybook project.
  //
  // Firefox is deliberately absent. Playwright 1.65.1 ships Firefox 159, and
  // that build cannot start on macOS 27: every launch dies with "Could not
  // find profile folder", with a forced reinstall and with a profile
  // directory created by hand. The binary itself runs — `firefox --version`
  // answers — so it is the build against this OS, not the install. Add the
  // project back when a Playwright release fixes it:
  //
  //   { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    // `npm run build` runs the seed through `prebuild`, so the catalogue is
    // rebuilt from `src/lib/data.ts` before anything is served.
    command: `npm run build && npx next start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    // A cold Next build plus a server start; the default 60s is not enough.
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
