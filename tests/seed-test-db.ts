import { execFileSync } from "node:child_process";
import { TEST_DB_PATH } from "./test-db-path";

/**
 * Builds the database the backend tests read, once per run.
 *
 * It shells out to the real `scripts/seed.ts` rather than inserting fixtures
 * of its own, so the schema under test is the schema the application ships.
 * A test that passes against a hand-built table proves nothing about the one
 * `npm run db:seed` creates.
 */
export default function setup() {
  execFileSync("node", ["scripts/seed.ts"], {
    env: { ...process.env, FARMART_DB_PATH: TEST_DB_PATH },
    stdio: "pipe",
  });
}
