import type { PartialStrykerOptions } from "@stryker-mutator/api/core";

/** Create shared Stryker config. */
export function createStrykerConfig(options?: { pool?: string }): PartialStrykerOptions {
  return {
    packageManager: "pnpm",
    reporters: ["html", "clear-text", "progress", "json"],
    testRunner: "vitest",
    coverageAnalysis: "perTest",
    checkers: [],
    plugins: ["@stryker-mutator/vitest-runner"],
    ignoreStatic: true,
    vitest: {
      pool: options?.pool ?? "vmThreads",
    },
  };
}
