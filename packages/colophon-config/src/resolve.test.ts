import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain } from "./domain";
import type { CphConfigRegistry } from "./registry";
import { resolveConfig, type CphOverride } from "./resolve";
import type { CphConfigInput } from "./types";

const tableDomain = defineConfigDomain({
  name: "table",
  schema: z.object({ density: z.enum(["compact", "comfortable"]).default("comfortable") }),
  preferences: z.object({ density: z.enum(["compact", "comfortable"]).optional() }),
});

const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = { table: tableDomain };

describe("resolveConfig precedence", () => {
  it("applies schema defaults", () => {
    const resolved = resolveConfig(domains, undefined, {}, []);
    expect(resolved.table).toEqual({ density: "comfortable" });
  });

  it("applies app config over defaults", () => {
    const config: CphConfigInput = { table: { density: "compact" } };
    const resolved = resolveConfig(domains, config, {}, []);
    expect(resolved.table).toEqual({ density: "compact" });
  });

  it("preference beats app config", () => {
    const config: CphConfigInput = { table: { density: "compact" } };
    const resolved = resolveConfig(domains, config, { table: { density: "comfortable" } }, []);
    expect(resolved.table).toEqual({ density: "comfortable" });
  });

  it("scoped override beats preference and app config", () => {
    const config: CphConfigInput = { table: { density: "compact" } };
    const overrides: CphOverride[] = [{ domain: "table", value: { density: "compact" } }];
    const resolved = resolveConfig(
      domains,
      config,
      { table: { density: "comfortable" } },
      overrides,
    );
    expect(resolved.table).toEqual({ density: "compact" });
  });

  it("innermost override wins", () => {
    const overrides: CphOverride[] = [
      { domain: "table", value: { density: "compact" } },
      { domain: "table", value: { density: "comfortable" } },
    ];
    const resolved = resolveConfig(domains, undefined, {}, overrides);
    expect(resolved.table).toEqual({ density: "comfortable" });
  });

  it("throws with domain and property path for invalid app config", () => {
    const config = { table: { density: "bogus" as unknown as "compact" } };
    expect(() => resolveConfig(domains, config, {}, [])).toThrow(/table: density/);
  });
});
