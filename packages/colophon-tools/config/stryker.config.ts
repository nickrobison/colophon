import type { PartialStrykerOptions } from "@stryker-mutator/api/core";

export interface StrykerConfigOptions {
  pool?: string;
  incremental?: boolean;
}

/** Create shared Stryker config. */
export function createStrykerConfig(options?: StrykerConfigOptions): PartialStrykerOptions {
  const envConcurrency = process.env.STRYKER_CONCURRENCY;
  const concurrency: number | `${number}%` =
    envConcurrency === undefined || envConcurrency === ""
      ? "80%"
      : /^\d+$/.test(envConcurrency)
        ? Number(envConcurrency)
        : (envConcurrency as `${number}%`);

  const config: PartialStrykerOptions = {
    packageManager: "pnpm",
    reporters: ["html", "clear-text", "progress", "json"],
    testRunner: "vitest",
    coverageAnalysis: "perTest",
    checkers: ["typescript"],
    plugins: ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
    ignoreStatic: true,
    thresholds: { break: 100 },
    concurrency,
    mutate: [
      "src/**/*.{ts,tsx}",
      "!src/**/*.test.{ts,tsx}",
      "!src/**/*.spec.{ts,tsx}",
      "!src/**/*.stories.{ts,tsx}",
      "!src/**/__tests__/**",
      "!src/test/**",
    ],
    vitest: {
      pool: options?.pool ?? "vmThreads",
    },
  };

  if (options?.incremental) {
    config.incremental = true;
    config.incrementalFile = "reports/stryker-incremental.json";
  }

  return config;
}
