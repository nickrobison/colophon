import { CphProvider } from "@nickrobison/colophon";

// oxlint-disable-next-line import/no-unassigned-import
import "../src/styles";
import type { Preview } from "@storybook/react";
const preview: Preview = {
  decorators: [
    (Story) => (
      <CphProvider>
        <Story />
      </CphProvider>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
};
export default preview;
