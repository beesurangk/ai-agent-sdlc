import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The database the backend tests read.
 *
 * Shared by `vitest.config.ts` (which passes it to the tests as
 * `FARMART_DB_PATH`) and by the global setup that seeds it — global setup
 * runs in the main process, where `test.env` has not been applied yet, so it
 * cannot read the variable it is setting up.
 *
 * A separate file from the dev database, so a test run never disturbs what
 * `npm run dev` is serving.
 */
export const TEST_DB_PATH = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "node_modules/.cache/farmart/test-catalogue.db",
);
