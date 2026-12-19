import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { createServer, type Plugin } from "vite";

import type { CphConfigDomain } from "./domain";
import { generateBuildConfigModuleText } from "./generate";
import { isRecord } from "./isRecord";

export interface ColophonBuildConfigPluginOptions {
  readonly configFile?: string;
  readonly outputDir?: string;
  readonly descriptorModules?: readonly string[];
}

const DEFAULT_OUTPUT_FILE = "colophon.build.config.ts";

async function loadDomainDescriptors(
  descriptorIds: readonly string[],
): Promise<Record<string, CphConfigDomain>> {
  const server = await createServer({
    configFile: false,
    logLevel: "error",
    server: { middlewareMode: true },
  });
  try {
    const modules = await Promise.all(descriptorIds.map((id) => server.ssrLoadModule(id)));
    const domains: Record<string, CphConfigDomain> = {};
    for (const mod of modules) {
      for (const value of Object.values(mod)) {
        if (!isRecord(value) || typeof value.schema === "undefined") {
          continue;
        }
        if (typeof value.name !== "string") {
          throw new Error("Domain descriptor must have a string name.");
        }
        if (domains[value.name] !== undefined) {
          throw new Error(`Duplicate domain "${value.name}" in descriptor modules.`);
        }
        const domainDef = value as unknown as CphConfigDomain;
        domains[value.name] = domainDef;
      }
    }
    return domains;
  } finally {
    await server.close();
  }
}

export async function regenerateBuildConfig(
  options: ColophonBuildConfigPluginOptions,
): Promise<string> {
  const configFile = options.configFile ?? "colophon.config.json";
  const outputDir = options.outputDir ?? ".colophon-build";
  const descriptorIds = options.descriptorModules ?? [];
  const configText = await readFile(configFile, "utf8");
  const input: unknown = JSON.parse(configText);
  const domains = await loadDomainDescriptors(descriptorIds);
  const text = generateBuildConfigModuleText(input, domains);
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, DEFAULT_OUTPUT_FILE), text, "utf8");
  return text;
}

/**
 * Vite plugin that reads an application `colophon.config.json`, loads
 * domain descriptor modules via the Vite module runner, validates the
 * config against the domains' `build` schemas, and writes the
 * deterministic generated TypeScript module.
 */
export function colophonBuildConfigPlugin(options: ColophonBuildConfigPluginOptions = {}): Plugin {
  return {
    name: "colophon-build-config",
    async buildStart() {
      await regenerateBuildConfig(options);
    },
    configureServer(server) {
      const onChange = async (file: string) => {
        if (file.endsWith("colophon.config.json") || options.descriptorModules?.includes(file)) {
          try {
            await regenerateBuildConfig(options);
          } catch (error) {
            this.error(String(error));
          }
        }
      };
      server.watcher.on("change", onChange);
      // The dev server watches only the project root by default; descriptor
      // modules live outside it.
      for (const id of options.descriptorModules ?? []) {
        server.watcher.add(id);
      }
    },
  };
}
