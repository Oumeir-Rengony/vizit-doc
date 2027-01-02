import { expect, type Page } from "@playwright/test";

// Made-up accounts at Neon. Their details are in .env.local.
export const TEST_DOCTOR_EMAIL = getSetting("TEST_DOCTOR_EMAIL");
/** An account that is not linked to a doctor. */
export const TEST_NO_DIARY_EMAIL = getSetting("TEST_NO_DIARY_EMAIL");
export const TEST_PASSWORD = getSetting("TEST_PASSWORD");

/** Where sign-in.setup.ts keeps the session for the other tests. */
export const SESSION_FILE = "playwright/.auth/test-doctor.json";

function getSetting(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Add ${name} to .env.local to run the browser tests.`);
  }
  return value;
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function expectCalendar(page: Page) {
  await expect(
    page.getByRole("region", { name: "Week calendar" }),
  ).toBeVisible();
}
