import {
  createStorybookE2EConfig,
  devices,
} from "@nickrobison/colophon-tools/config/playwright.base";

export default createStorybookE2EConfig({
  port: 6408,
  projects: [
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"], browserName: "firefox" },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
