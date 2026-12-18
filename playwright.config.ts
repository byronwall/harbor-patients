import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: process.env.BASE_URL || "http://127.0.0.1:8124",
    viewport: { width: 1440, height: 940 },
    launchOptions: {
      channel: process.env.CI ? undefined : "chrome",
      args: ["--use-mock-keychain", "--password-store=basic"],
    },
  },
});
