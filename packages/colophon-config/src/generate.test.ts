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
