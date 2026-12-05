import { DatabaseSync } from "node:sqlite";
import { DEFAULT_DB_PATH } from "@/lib/db/path";

/**
 * The SQLite connection, opened once per process and read-only.
 *
 * `node:sqlite` rather than `better-sqlite3`: it is in the Node runtime, so
 * the project keeps its four dependencies and there is no native module to
 * rebuild on every Node upgrade. The trade is an `ExperimentalWarning` on
 * boot, which is why `npm run dev` prints one line about SQLite.
 *
 * Read-only on purpose. Every write goes through `npm run db:seed`, so a page
 * or a route handler cannot corrupt the catalogue, and `next build` can open
 * the same file from nine prerender workers at once without locking.
 *
 * Server-only: `node:sqlite` has no browser build, and nothing in
 * `src/components` imports this. Stories and the `/overview` previews render
 * from `src/lib/data.ts` fixtures instead.
 *
 * The path is kept relative — resolving it against `process.cwd()` reads as
 * dynamic filesystem access to Turbopack's tracer, which then traces the
 * whole project into the build output.
 */

const DB_PATH = process.env.FARMART_DB_PATH ?? DEFAULT_DB_PATH;

let connection: DatabaseSync | undefined;

export function db(): DatabaseSync {
  if (!connection) {
    try {
      connection = new DatabaseSync(DB_PATH, { readOnly: true });
    } catch (cause) {
      throw new Error(
        `Could not open the catalogue database at ${DB_PATH}. ` +
          `Run \`npm run db:seed\` to build it.`,
        { cause },
      );
    }
  }
  return connection;
}
