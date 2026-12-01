import { createLibViteConfig } from "../../tools/config/vite-lib.base.ts";

export default createLibViteConfig({
  dirname: import.meta.dirname,
  external: ["react", "react-dom", "react-aria-components", "@tanstack/react-form", "zod"],
});
