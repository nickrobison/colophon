import { z } from "zod";

// Fixture descriptor module for the Vite plugin tests. Loaded through
// Vite's module runner (ssrLoadModule), not imported directly.
export const buildDomain = {
  name: "build",
  schema: z.object({ density: z.enum(["a", "b"]).default("a") }),
  build: { density: z.enum(["a", "b"]) },
};
