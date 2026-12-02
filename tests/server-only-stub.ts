/**
 * Stands in for the `server-only` package during tests.
 *
 * That package exists to fail a build: its default entry throws, and only the
 * `react-server` export condition resolves to something harmless. Vitest
 * externalises node_modules and resolves them through Node, so the condition
 * never applies and importing `src/lib/storefront.ts` would throw before a
 * single assertion ran.
 *
 * Aliasing it here keeps the guard where it belongs — `next build` still
 * fails if a client component imports that module — while letting the tests
 * call the server code the way the server calls it.
 */
export {};
