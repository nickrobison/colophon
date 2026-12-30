import type { PartialStrykerOptions } from "@stryker-mutator/api/core";

/** Create shared Stryker config. */
export function createStrykerConfig(options?: { pool?: string }): PartialStrykerOptions {
  return {
    packageManager: "pnpm",
    reporters: ["html", "clear-text", "progress"],
    testRunner: "vitest",
    coverageAnalysis: "perTest",
    checkers: ["typescript"],
    plugins: ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
    ignoreStatic: true,
    vitest: {
      pool: options?.pool ?? "vmThreads",
    },
  };
}
