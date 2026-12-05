import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

import { TEST_DB_PATH } from './tests/test-db-path';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

/**
 * The backend tests run against a real SQLite file, seeded once per run. Not a
 * mock: the queries are SQL, and a mock of SQLite would only prove that the
 * mock agrees with itself.
 */

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    /**
     * Coverage is off unless `--coverage` asks for it (`npm run test:report`),
     * so the everyday run stays fast. It measures the backend only: the
     * Storybook project renders components in a browser and its "coverage"
     * would say more about which stories exist than about what is tested.
     */
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/app/api/**'],
      exclude: ['**/*.test.ts', 'src/lib/data.ts', 'src/lib/fixtures.ts'],
      reporter: ['text-summary', 'json-summary', 'html'],
      reportsDirectory: 'public/test-coverage',
    },
    projects: [
      {
        // Unit tests for the pure modules, plus integration tests that call
        // the route handlers with a real Request against a real database.
        test: {
          name: 'backend',
          environment: 'node',
          include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
          env: { FARMART_DB_PATH: TEST_DB_PATH },
          globalSetup: [path.join(dirname, 'tests/seed-test-db.ts')],
        },
        resolve: {
          // The Storybook project gets `@/*` from the Next framework plugin;
          // this one has to declare it.
          alias: {
            '@': path.join(dirname, 'src'),
            // See tests/server-only-stub.ts: the real package throws unless
            // resolved under the `react-server` condition, which Vitest does
            // not apply to externalised dependencies.
            'server-only': path.join(dirname, 'tests/server-only-stub.ts'),
          },
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
