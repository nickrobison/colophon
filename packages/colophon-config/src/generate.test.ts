import { describe, expect, it } from "vitest";
import { z } from "zod";

import { defineConfigDomain, type CphConfigDomain } from "./domain";
import { generateBuildConfig, generateBuildConfigModuleText } from "./generate";
import type { CphConfigRegistry } from "./registry";

const tableDomain = defineConfigDomain({
  name: "table",
  schema: z.object({ density: z.enum(["compact", "comfortable"]).default("comfortable") }),
  build: { density: z.enum(["compact", "comfortable"]) },
});

const domains: Record<keyof CphConfigRegistry, CphConfigDomain> = { table: tableDomain };

describe("generateBuildConfig", () => {
  it("accepts a valid build config", () => {
    expect(generateBuildConfig({ table: { density: "compact" } }, domains)).toEqual({
      table: { density: "compact" },
    });
  });

  it("throws on unknown domain", () => {
    expect(() => generateBuildConfig({ bogus: {} }, domains)).toThrow(/Unknown domain "bogus"/);
  });

  it("throws when a build field value fails the build schema but passes the domain schema", () => {
    const looseDomain = defineConfigDomain({
      name: "table",
      schema: z.object({ density: z.string().optional() }),
      build: { density: z.enum(["a", "b"]) },
    });
    const looseDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = { table: looseDomain };
    expect(() => generateBuildConfig({ table: { density: "c" } }, looseDomains)).toThrow(
      /table: density/,
    );
  });

  it("throws on unknown field", () => {
    expect(() => generateBuildConfig({ table: { bogus: 1 } }, domains)).toThrow(
      /Unknown field "bogus" for domain "table"/,
    );
  });

  it("throws on missing build field", () => {
    expect(() => generateBuildConfig({ table: {} }, domains)).toThrow(
      /Missing field "density" for domain "table"/,
    );
  });

  it("throws with domain and path for invalid value, without the value", () => {
    let message = "";
    try {
      generateBuildConfig({ table: { density: "bogus" } }, domains);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/table: density/);
    expect(message).not.toContain("bogus");
  });

  it("rejects a field that is valid in the runtime schema but absent from build", () => {
    const domains2: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: defineConfigDomain({
        name: "table",
        schema: z.object({
          density: z.enum(["compact", "comfortable"]).default("comfortable"),
          theme: z.string().optional(),
        }),
        build: { density: z.enum(["compact", "comfortable"]) },
      }),
    };
    expect(() =>
      generateBuildConfig({ table: { density: "compact", theme: "dark" } }, domains2),
    ).toThrow(/Unknown field "theme" for domain "table"/);
  });

  it("rejects a domain without a build schema", () => {
    const noBuildDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: defineConfigDomain({
        name: "table",
        schema: z.object({ density: z.enum(["compact", "comfortable"]).default("comfortable") }),
      }),
    };
    expect(() => generateBuildConfig({ table: { density: "compact" } }, noBuildDomains)).toThrow(
      /Domain "table" declares no build schema/,
    );
  });

  it("throws when a domain config is not a JSON object", () => {
    expect(() => generateBuildConfig({ table: "oops" }, domains)).toThrow(
      /table" config must be a JSON object/,
    );
  });

  it("throws when input is not a JSON object", () => {
    expect(() => generateBuildConfig(null as unknown as never, domains)).toThrow(
      /Build config must be a JSON object/,
    );
  });

  it("throws when the domain schema fails on defaults", () => {
    const strictTableDomain = defineConfigDomain({
      name: "table",
      schema: z.object({ density: z.enum(["compact", "comfortable"]) }),
      build: { density: z.enum(["compact", "comfortable"]) },
    });
    const strictDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: strictTableDomain,
    };
    expect(() => generateBuildConfig({ table: { density: "compact" } }, strictDomains)).toThrow(
      /table: /,
    );
  });

  it("throws when cross-field refinement rejects merged values", () => {
    const zoomTableDomain = defineConfigDomain({
      name: "table",
      schema: z
        .object({
          minZoom: z.number().default(1),
          maxZoom: z.number().default(2),
        })
        .refine((value) => value.minZoom <= value.maxZoom, {
          message: "minZoom must be less than or equal to maxZoom",
          path: ["minZoom"],
        }),
      build: { minZoom: z.number(), maxZoom: z.number() },
    });
    const zoomDomains: Record<keyof CphConfigRegistry, CphConfigDomain> = {
      table: zoomTableDomain,
    };
    expect(() => generateBuildConfig({ table: { minZoom: 5, maxZoom: 1 } }, zoomDomains)).toThrow(
      /table: minZoom: minZoom must be less than or equal to maxZoom/,
    );
  });
});

describe("generateBuildConfigModuleText", () => {
  it("is byte-identical across runs", () => {
    const input = { table: { density: "compact" } };
    const first = generateBuildConfigModuleText(input, domains);
    const second = generateBuildConfigModuleText(input, domains);
    expect(first).toBe(second);
  });

  it("renders a deterministic module", () => {
    const text = generateBuildConfigModuleText({ table: { density: "compact" } }, domains);
    expect(text).toBe(
      `import type { CphResolvedConfig } from "@nickrobison/colophon-config";

export const tableConfig = {
  density: "compact",
} as const satisfies Pick<CphResolvedConfig["table"], "density">;
`,
    );
  });
});

describe("generateBuildConfig locked value validation", () => {
  it("throws with domain and path when a locked build value has the wrong type", () => {
    expect(() => generateBuildConfig({ table: { density: 5 } }, domains)).toThrow(/table: density/);
  });
});

describe("generateBuildConfig domain schema base", () => {
  it("throws when the domain schema produces a non-record from its defaults", () => {
    const nonRecordDomains = {
      table: {
        name: "table",
        schema: z.object({}).transform(() => "not a record"),
        build: { density: z.enum(["compact", "comfortable"]) },
      },
    } as unknown as Record<string, CphConfigDomain>;
    expect(() => generateBuildConfig({ table: { density: "compact" } }, nonRecordDomains)).toThrow(
      /Domain "table" schema must produce a record/,
    );
  });
});

describe("generateBuildConfigModuleText domain ordering and fields", () => {
  it("orders domain modules by locale comparison, not default sort", () => {
    const bDomain = {
      name: "B",
      schema: z.object({ density: z.enum(["a", "b"]).default("a") }),
      build: { density: z.enum(["a", "b"]) },
    } as unknown as CphConfigDomain;
    const aDomain = {
      name: "a",
      schema: z.object({ density: z.enum(["a", "b"]).default("a") }),
      build: { density: z.enum(["a", "b"]) },
    } as unknown as CphConfigDomain;
    const sortDomains: Record<string, CphConfigDomain> = { B: bDomain, a: aDomain };
    const text = generateBuildConfigModuleText(
      { B: { density: "a" }, a: { density: "a" } },
      sortDomains,
    );
    expect(text.indexOf("export const aConfig")).toBeLessThan(text.indexOf("export const BConfig"));
  });

  it('joins multiple locked field names with " | " in the satisfies type', () => {
    const multiDomain = {
      name: "table",
      schema: z.object({
        density: z.enum(["compact", "comfortable"]).default("compact"),
        theme: z.string().optional(),
      }),
      build: { density: z.enum(["compact", "comfortable"]), theme: z.string() },
    } as unknown as CphConfigDomain;
    const multiDomains: Record<string, CphConfigDomain> = { table: multiDomain };
    const text = generateBuildConfigModuleText(
      { table: { density: "compact", theme: "dark" } },
      multiDomains,
    );
    expect(text).toContain('"density" | "theme"');
  });

  it("renders a null literal for a locked field whose value is undefined", () => {
    const anyDomain = {
      name: "table",
      schema: z.object({ value: z.any().optional() }),
      build: { value: z.any() },
    } as unknown as CphConfigDomain;
    const anyDomains: Record<string, CphConfigDomain> = { table: anyDomain };
    const text = generateBuildConfigModuleText({ table: { value: undefined } }, anyDomains);
    expect(text).toContain("value: null,");
  });
});
