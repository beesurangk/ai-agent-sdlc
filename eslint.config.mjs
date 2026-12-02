// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Storybook build output — minified bundles, not source.
    "storybook-static/**",
    // Vitest's coverage report — generated HTML and vendored scripts.
    "public/test-coverage/**",
    // Installed agent skills ship their own vendored JS.
    ".claude/**",
  ]),
  ...storybook.configs["flat/recommended"]
]);

export default eslintConfig;
