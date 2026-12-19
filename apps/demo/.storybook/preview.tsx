import { CphProvider } from "@nickrobison/colophon";

import "@nickrobison/colophon/foundation.css";
import "@nickrobison/colophon/components.css";
import "../src/demo.css";
import "@nickrobison/colophon-notifications/notifications-tokens.css";
import "@nickrobison/colophon-notifications/components.css";
import "@nickrobison/colophon-pdf/pdf-tokens.css";
import "@nickrobison/colophon-pdf/components.css";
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
