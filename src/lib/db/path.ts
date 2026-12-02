/**
 * Where the catalogue database lives.
 *
 * **Not in the repo.** Turbopack's dev watcher treats a file read during
 * render as a dependency of the page that read it, so a database under
 * `data/` invalidates `/` on every request and the dev server recompiles in a
 * loop — the page reloads before it can finish hydrating. `node_modules/`
 * is outside everything that is watched, and the database is generated output
 * like any other cache, so that is where `npm run db:seed` writes it.
 *
 * Override with `FARMART_DB_PATH` to put it somewhere a GUI can open it:
 *
 * ```bash
 * FARMART_DB_PATH=/tmp/farmart.db npm run db:seed
 * FARMART_DB_PATH=/tmp/farmart.db npm run dev
 * ```
 */
export const DEFAULT_DB_PATH = "node_modules/.cache/farmart/catalogue.db";
