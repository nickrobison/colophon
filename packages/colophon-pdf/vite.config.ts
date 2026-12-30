import { createLibViteConfig } from "@nickrobison/colophon-tools/config/vite-lib.base";

export default createLibViteConfig({
  dirname: import.meta.dirname,
  external: ["react", "react-dom", "react-aria-components", "@embedpdf/react", "@embedpdf/engine"],
});
