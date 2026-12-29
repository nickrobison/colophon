import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: process.env.COLOPHON_CSS_OUT_DIR,
    emptyOutDir: true,
    minify: false,
    cssMinify: false,
    rollupOptions: { input: process.env.COLOPHON_CSS_ENTRY },
  },
});
