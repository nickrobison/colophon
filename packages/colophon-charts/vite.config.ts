import { createLibViteConfig } from "../../tools/config/vite-lib.base";

export default createLibViteConfig({
  dirname: import.meta.dirname,
  external: [/^@tanstack\/charts(?:\/.+)?$/, "react", "react-dom", "react-aria-components"],
});
