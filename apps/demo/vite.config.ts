import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { colophonBuildConfigPlugin } from "../../packages/colophon-config/src/vite";
const pkg = path.resolve(import.meta.dirname, "../../packages/colophon");
const pdfPkg = path.resolve(import.meta.dirname, "../../packages/colophon-pdf");
export default defineConfig(({ command }) => ({
  plugins: [
    react({ compiler: command === "build" ? { logDiagnostics: true } : false }),
    tailwindcss(),
    colophonBuildConfigPlugin({
      configFile: path.resolve(import.meta.dirname, "colophon.config.json"),
      outputDir: path.resolve(import.meta.dirname, ".colophon-build"),
      descriptorModules: [
        path.resolve(import.meta.dirname, "../../packages/colophon-pdf/src/config/domains.ts"),
      ],
    }),
  ],
  resolve: {
    alias: [
      {
        find: "@nickrobison/colophon/foundation.css",
        replacement: path.join(pkg, "src/foundation/tokens.css"),
      },
      {
        find: "@nickrobison/colophon/theme.css",
        replacement: path.join(pkg, "src/foundation/theme.css"),
      },
      {
        find: "@nickrobison/colophon/components.css",
        replacement: path.join(pkg, "src/components.css"),
      },
      {
        find: "@nickrobison/colophon-forms/components.css",
        replacement: path.resolve(
          import.meta.dirname,
          "../../packages/colophon-forms/src/components.css",
        ),
      },
      {
        find: "@nickrobison/colophon-forms",
        replacement: path.resolve(
          import.meta.dirname,
          "../../packages/colophon-forms/src/index.ts",
        ),
      },
      {
        find: "@nickrobison/colophon-table/components.css",
        replacement: path.resolve(
          import.meta.dirname,
          "../../packages/colophon-table/src/components.css",
        ),
      },
      {
        find: "@nickrobison/colophon-table/table-tokens.css",
        replacement: path.resolve(
          import.meta.dirname,
          "../../packages/colophon-table/src/table-tokens.css",
        ),
      },
      {
        find: "@nickrobison/colophon-table",
        replacement: path.resolve(
          import.meta.dirname,
          "../../packages/colophon-table/src/index.ts",
        ),
      },
      {
        find: "@nickrobison/colophon-pdf/pdf-tokens.css",
        replacement: path.join(pdfPkg, "src/pdf-tokens.css"),
      },
      {
        find: "@nickrobison/colophon-pdf/components.css",
        replacement: path.join(pdfPkg, "src/components.css"),
      },
      {
        find: "@nickrobison/colophon-pdf",
        replacement: path.join(pdfPkg, "src/index.ts"),
      },
      { find: "@nickrobison/colophon", replacement: path.join(pkg, "src/index.ts") },
    ],
  },
  server: { port: 5173 },
}));
