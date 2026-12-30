import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain, type CphDomainPreferenceOutput } from "./domain";
import type { CphConfigRegistry } from "./registry";
import {
  resolveConfig,
  resolveDomainValue,
  formatZodError,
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

describe("formatZodError", () => {
  function zodErrorOf(schema: z.ZodType, input: unknown) {
    const result = schema.safeParse(input);
    if (result.success || result.error === undefined) {
      throw new Error("expected the parse to fail");
    }
    return result.error;
  }

  it("joins nested property paths with dots", () => {
    const schema = z.object({ layout: z.object({ density: z.enum(["compact", "comfortable"]) }) });
    const error = zodErrorOf(schema, { layout: { density: "bogus" } });
    const message = formatZodError("table", error);
    expect(message).toContain("table: layout.density: ");
  });

  it("renders (root) for issues without a path", () => {
    const schema = z.string();
    const error = zodErrorOf(schema, 5);
    const message = formatZodError("table", error);
    expect(message).toContain("table: (root): ");
  });

  it('joins multiple issues with "; "', () => {
    const schema = z.object({ a: z.string(), b: z.string() });
    const error = zodErrorOf(schema, { a: 1, b: 2 });
    const message = formatZodError("table", error);
    expect(message).toContain("; ");
    expect(message.match(/table: a: /g)).toHaveLength(1);
    expect(message.match(/table: b: /g)).toHaveLength(1);
  });
});

describe("resolveDomainValue input guards", () => {
  it("ignores a non-record app value", () => {
    const resolved = resolveDomainValue(
      "table",
      tableDomain,
      "junk" as unknown as CphDomainInput<"table">,
      undefined,
      [],
    );
    expect(resolved).toEqual({ density: "comfortable" });
  });

  it("ignores a non-record preference value", () => {
    const resolved = resolveDomainValue(
      "table",
      tableDomain,
      undefined,
      "junk" as unknown as CphDomainPreferenceOutput<"table">,
      [],
    );
    expect(resolved).toEqual({ density: "comfortable" });
  });

  it("ignores a non-record override", () => {
    const resolved = resolveDomainValue("table", tableDomain, undefined, undefined, [
      "junk" as unknown as CphDomainInput<"table">,
    ]);
    expect(resolved).toEqual({ density: "comfortable" });
  });
});

describe("resolveDomainValue base defaults", () => {
  it("merges schema defaults from the base parse before app values", () => {
    const domainDef: CphConfigDomain = {
      name: "table",
      schema: z.object({
        layout: z.object({ density: z.enum(["compact", "comfortable"]) }).default({
          density: "comfortable",
        }),
      }),
    };
    const resolved = resolveDomainValue("table", domainDef, undefined, undefined, []);
    expect(resolved).toEqual({ layout: { density: "comfortable" } });
  });
});

describe("resolveConfig override scoping", () => {
  it("applies overrides only to the matching domain", () => {
    const otherDomain = {
      name: "other",
      schema: z.object({ density: z.enum(["compact", "comfortable"]).default("comfortable") }),
    } as CphConfigDomain;
    const domains = { table: tableDomain, other: otherDomain } as unknown as Record<
      keyof CphConfigRegistry,
      CphConfigDomain
    >;
    const overrides: CphOverride[] = [{ domain: "table", value: { density: "compact" } }];
    const resolved = resolveConfig(domains, undefined, {}, overrides);
    expect(resolved.table).toEqual({ density: "compact" });
    const other = (resolved as unknown as { other: { density: string } }).other;
    expect(other).toEqual({ density: "comfortable" });
  });
});

describe("resolveDomainValue base data guards", () => {
  it("falls back to an empty base when the schema default is not a record", () => {
    const domainDef: CphConfigDomain = {
      name: "table",
      schema: z.object({}).transform((): "not a record" => "not a record"),
    };
    const resolved = resolveDomainValue("table", domainDef, undefined, undefined, []);
    expect(resolved).toBe("not a record");
  });
});
