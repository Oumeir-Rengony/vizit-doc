import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

// The test accounts. Next.js reads this file by itself, but Playwright does not.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

// Not 3000, so the tests never use a development server that is already open.
const PORT = 3100;

export default defineConfig({
  testDir: "playwright",
  outputDir: "playwright/results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://localhost:${PORT}`,
    timezoneId: "Indian/Mauritius",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "sign in", testMatch: "sign-in.setup.ts" },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/test-doctor.json",
      },
      dependencies: ["sign in"],
    },
  ],
  webServer: {
    // The same build that goes live, with the Neon database of .env.local.
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
  },
});
