import { CphProvider } from "@nickrobison/colophon";
import type { Preview } from "@storybook/react";

// oxlint-disable-next-line import/no-unassigned-import
import "../src/styles";
import { readAppearance } from "../src/appearance";

const preview: Preview = {
  decorators: [
    (Story) => {
      const appearance = readAppearance();
      return (
        <CphProvider defaultTheme={appearance.theme} defaultDensity={appearance.density}>
          <Story />
        </CphProvider>
      );
    },
  ],
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
};
export default preview;
