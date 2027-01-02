import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["{config,mutation}/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["config/stryker.config.ts", "mutation/changed-mutant.ts"],
    },
  },
});
