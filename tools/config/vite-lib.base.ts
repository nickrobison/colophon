import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export function createLibViteConfig(options: { dirname: string; external: (string | RegExp)[] }) {
  return defineConfig(({ command }) => ({
    plugins: [
      react({ compiler: command === "build" ? { logDiagnostics: true } : false }),
      tailwindcss(),
    ],
    build: {
      lib: {
        entry: path.resolve(options.dirname, "src/index.ts"),
        formats: ["es"],
        fileName: () => "index.js",
      },
      rollupOptions: { external: options.external },
    },
  }));
}
