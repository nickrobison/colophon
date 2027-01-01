import os from "node:os";

import type { PartialStrykerOptions } from "@stryker-mutator/api/core";

/** Create shared Stryker config. */
export function createStrykerConfig(options?: { pool?: string }): PartialStrykerOptions {
  return {
    packageManager: "pnpm",
    reporters: ["html", "clear-text", "progress", "json"],
    testRunner: "vitest",
    coverageAnalysis: "perTest",
    // TypeScript checker disabled: it produced 1,317 CompileError mutants in
    // forms/table/notifications/pdf and Stryker's disable comments are not
    // JSX-safe. Native tsc is still enforced by package lint/build.
    checkers: [],
    plugins: ["@stryker-mutator/vitest-runner"],
    ignoreStatic: true,
    concurrency:
      Number(process.env.STRYKER_CONCURRENCY) || Math.max(1, Math.floor(os.cpus().length * 0.8)),
    vitest: {
      pool: options?.pool ?? "vmThreads",
    },
  };
}
