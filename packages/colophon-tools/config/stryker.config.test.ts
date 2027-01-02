import { afterEach, describe, expect, it, vi } from "vitest";

import { createStrykerConfig } from "./stryker.config";

describe("createStrykerConfig", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns default config", () => {
    vi.stubEnv("STRYKER_CONCURRENCY", "");
    const config = createStrykerConfig();
    expect(config.packageManager).toBe("pnpm");
    expect(config.concurrency).toBe("80%");
    expect(config.checkers).toEqual(["typescript"]);
    expect(config.thresholds).toEqual({ break: 100 });
    expect(config.vitest).toEqual({ pool: "vmThreads" });
    expect(config.incremental).toBeUndefined();
  });

  it("supports explicit pool and incremental options", () => {
    const config = createStrykerConfig({ pool: "threads", incremental: true });
    expect(config.vitest).toEqual({ pool: "threads" });
    expect(config.incremental).toBe(true);
    expect(config.incrementalFile).toBe("reports/stryker-incremental.json");
  });

  it("uses numeric STRYKER_CONCURRENCY when set", () => {
    vi.stubEnv("STRYKER_CONCURRENCY", "4");
    const config = createStrykerConfig();
    expect(config.concurrency).toBe(4);
  });

  it("uses percentage STRYKER_CONCURRENCY when set", () => {
    vi.stubEnv("STRYKER_CONCURRENCY", "50%");
    const config = createStrykerConfig();
    expect(config.concurrency).toBe("50%");
  });
});
