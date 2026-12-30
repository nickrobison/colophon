import { createStorybookVitestConfig } from "@nickrobison/colophon-tools/config/vitest.storybook.base";

export default createStorybookVitestConfig({
  dirname: import.meta.dirname,
  storybookUrl: "http://127.0.0.1:6006",
});
