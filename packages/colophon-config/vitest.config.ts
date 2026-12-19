import { defineConfig } from "vitest/config";

import { createVitestConfig } from "../../tools/config/vitest.base";

const baseConfig = createVitestConfig({ excludeE2E: true });

export default defineConfig({
  ...baseConfig,
  test: { ...baseConfig.test, pool: "threads" },
});
