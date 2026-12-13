import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";

// Actual browser engines with mobile device profiles, not just narrow desktop Chrome.
// Android uses Chromium with a Pixel device profile; iOS uses WebKit with an iPhone profile.
export default defineConfig({
  ...base,
  testMatch: [/landings\.spec\.ts$/, /mobile-layout\.spec\.ts$/, /customer-conversion\.spec\.ts$/],
  outputDir: "test-results/mobile-cross-browser",
  reporter: process.env.CI
    ? [["github"], ["html", { outputFolder: "playwright-mobile-report", open: "never" }]]
    : [["list"], ["html", { outputFolder: "playwright-mobile-report", open: "on-failure" }]],
  projects: [
    {
      name: "android-chrome",
      use: { ...devices["Pixel 7"], browserName: "chromium" },
    },
    {
      name: "iphone-webkit",
      use: { ...devices["iPhone 13"], browserName: "webkit" },
    },
  ],
});
