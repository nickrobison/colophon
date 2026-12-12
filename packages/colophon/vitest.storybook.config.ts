import { createStorybookVitestConfig } from "../../tools/config/vitest.storybook.base.ts";

export default createStorybookVitestConfig({
  dirname: import.meta.dirname,
  storybookUrl: "http://127.0.0.1:6006",
});
