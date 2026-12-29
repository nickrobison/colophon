import path from "node:path";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export function createStorybookVitestConfig(options: { dirname: string; storybookUrl: string }) {
  return defineConfig({
    plugins: [
      storybookTest({
        configDir: path.join(options.dirname, ".storybook"),
        storybookUrl: options.storybookUrl,
      }),
    ],
    test: {
      name: "storybook",
      // Story plays and slow stories (heavy tables, autosave debounces)
      // exceed the vitest default of 15s on macOS runners.
      testTimeout: 30000,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: "firefox" }, { browser: "webkit" }],
      },
    },
  });
}
