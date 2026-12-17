import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain } from "./domain";
import type { CphConfigRegistry } from "./registry";
import {
  resolveConfig,
  resolveDomainValue,
  type CphOverride,
  type CphDomainInput,
} from "./resolve";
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

describe("resolveDomainValue nested merge and immutability", () => {
  const nestedDomainDef: CphConfigDomain = {
    name: "table",
    schema: z.object({
      layout: z
        .object({
          density: z.enum(["compact", "comfortable"]).default("comfortable"),
          borders: z.boolean().default(true),
        })
        .default({ density: "comfortable", borders: true }),
    }),
  };

  it("preserves sibling keys on a nested partial override", () => {
    const override = { layout: { density: "compact" } } as unknown as CphDomainInput<"table">;
    const resolved = resolveDomainValue("table", nestedDomainDef, undefined, undefined, [override]);
    expect(resolved).toEqual({ layout: { density: "compact", borders: true } });
  });

  it("deep-freezes resolved values and the resolved config graph", () => {
    const resolved = resolveDomainValue("table", nestedDomainDef, undefined, undefined, []);
    expect(Object.isFrozen(resolved)).toBe(true);
    expect(Object.isFrozen((resolved as unknown as { layout: object }).layout)).toBe(true);

    const config = resolveConfig({ table: nestedDomainDef }, undefined, {}, []);
    expect(Object.isFrozen(config)).toBe(true);
    expect(Object.isFrozen(config.table)).toBe(true);
  });
});

describe("resolveDomainValue required fields", () => {
  const requiredDomainDef: CphConfigDomain = {
    name: "table",
    schema: z.object({ mode: z.enum(["a", "b"]) }),
  };

  it("throws a formatted error when a required field is missing", () => {
    expect(() => resolveDomainValue("table", requiredDomainDef, undefined, undefined, [])).toThrow(
      /table: mode/,
    );
  });

  it("resolves when the app config supplies the required field", () => {
    const appValue = { mode: "a" } as unknown as CphDomainInput<"table">;
    const resolved = resolveDomainValue("table", requiredDomainDef, appValue, undefined, []);
    expect(resolved).toEqual({ mode: "a" });
  });
});
