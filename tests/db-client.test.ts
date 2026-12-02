import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The failure a fresh clone meets first: no database yet.
 *
 * `.claude/skills/onboard` tells people this error names the fix, so the
 * message is part of the onboarding contract, not an incidental string.
 */
describe("the database connection", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("tells you how to build the database when it is missing", async () => {
    vi.stubEnv("FARMART_DB_PATH", "node_modules/.cache/farmart/does-not-exist.db");
    vi.resetModules(); // the module memoises the connection

    const { db } = await import("@/lib/db/client");
    expect(() => db()).toThrow(/Could not open the catalogue database/);
    expect(() => db()).toThrow(/npm run db:seed/);
  });

  it("opens the seeded database and reuses one connection", async () => {
    vi.resetModules();
    const { db } = await import("@/lib/db/client");
    expect(db()).toBe(db());
  });

  it("is read-only, so a page or route cannot corrupt the catalogue", async () => {
    vi.resetModules();
    const { db } = await import("@/lib/db/client");
    expect(() => db().exec("DELETE FROM products")).toThrow();
  });
});
