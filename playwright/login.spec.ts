import { expect, test } from "@playwright/test";

import {
  expectCalendar,
  signIn,
  TEST_DOCTOR_EMAIL,
  TEST_NO_DIARY_EMAIL,
  TEST_PASSWORD,
} from "./accounts";

// These start signed out, unlike the other tests.
test.use({ storageState: { cookies: [], origins: [] } });

for (const address of ["/", "/patients", "/patients/record?id=1", "/setup"]) {
  test(`${address} asks a signed-out visitor to sign in`, async ({ page }) => {
    await page.goto(address);
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { name: "Sign in to your diary" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  });
}

test("a wrong password is refused, and the email stays", async ({ page }) => {
  await signIn(page, TEST_DOCTOR_EMAIL, "not-the-password");
  await expect(
    page.getByText("The email or password is wrong."),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(TEST_DOCTOR_EMAIL);
  await expect(page).toHaveURL(/\/login$/);
});

test("a doctor can sign in, and out again", async ({ page }) => {
  await signIn(page, TEST_DOCTOR_EMAIL, TEST_PASSWORD);
  await expectCalendar(page);

  // There is nothing to sign in to any more.
  await page.goto("/login");
  await expectCalendar(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/patients");
  await expect(page).toHaveURL(/\/login/);
});

test("an account without a doctor sees no diary", async ({ page }) => {
  await signIn(page, TEST_NO_DIARY_EMAIL, TEST_PASSWORD);
  await expect(
    page.getByRole("heading", { name: "This account has no diary" }),
  ).toBeVisible();

  await page.goto("/patients");
  await expect(page).toHaveURL(/\/no-access$/);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
