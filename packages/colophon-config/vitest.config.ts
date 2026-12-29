import { createVitestConfig } from "@nickrobison/colophon-tools/config/vitest.base";
import { defineConfig } from "vitest/config";

const baseConfig = createVitestConfig({ excludeE2E: true });

export default defineConfig({
  ...baseConfig,
  test: { ...baseConfig.test, pool: "threads" },
});
