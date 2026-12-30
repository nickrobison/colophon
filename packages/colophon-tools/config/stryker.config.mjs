// @ts-check
/**
 * Create shared Stryker config
 * @returns {import('@stryker-mutator/api/core').PartialStrykerOptions}
 */
export function createStrykerConfig() {
    return {
        packageManager: "pnpm",
        reporters: ["html", "clear-text", "progress"],
        testRunner: "vitest",
        coverageAnalysis: "perTest",
        checkers: ["typescript"],
        plugins: ["@stryker-mutator/vitest-runner", "@stryker-mutator/typescript-checker"],
        ignoreStatic: true,
        vitest: {
            pool: "vmThreads"
        }
    };
};
