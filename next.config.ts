import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  /**
   * Ship the catalogue database inside the serverless functions.
   *
   * `src/lib/db/path.ts` keeps the path a relative string on purpose, so
   * Turbopack's tracer does not treat it as filesystem access and drag the
   * whole project into the build. The cost of that is this: the tracer
   * cannot see the database either, and a function deployed without it
   * throws `Could not open the catalogue database` on the first request.
   * The storefront never notices — `/` and `/product/[id]` are prerendered
   * — but `/search`'s streamed results and every `/api` route read SQLite at
   * request time.
   *
   * Naming the file here puts it in the bundle at the same relative path, so
   * `process.cwd()` resolution keeps working in the function.
   */
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/.cache/farmart/catalogue.db"],
    "/search": ["./node_modules/.cache/farmart/catalogue.db"],
    "/": ["./node_modules/.cache/farmart/catalogue.db"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
