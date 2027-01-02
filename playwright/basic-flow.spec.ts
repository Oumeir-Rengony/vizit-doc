import { expect, test } from "@playwright/test";

// Only the basic journeys for now. The diary lives in the memory of the tab, so
// there is no saved data to test yet. These start signed in as the test doctor.

// A Wednesday morning in the demo diary. The demo data is made from this date,
// so it is the same on every run.
const NOW = new Date("2026-03-11T07:05:00+04:00");

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: NOW });
});

test("each main page opens from the menu", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "9 to 15 March 2026" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Week calendar" }),
  ).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Main" });
  await menu.getByRole("link", { name: "Patients" }).click();
  await expect(page).toHaveURL(/\/patients$/);
  await expect(page.getByText("22 patients.")).toBeVisible();

  await menu.getByRole("link", { name: "Setup" }).click();
  await expect(page).toHaveURL(/\/setup$/);
  await expect(
    page.getByRole("heading", { name: "Weekly hours" }),
  ).toBeVisible();

  await menu.getByRole("link", { name: "Calendar" }).click();
  await expect(
    page.getByRole("region", { name: "Week calendar" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("a new booking can be made, and the visit finished", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add a booking" }).click();

  const form = page.getByRole("dialog", { name: "Add a booking" });
  await form.getByLabel("Patient's name").fill("Basic Flow");
  await form.getByLabel("Start time").fill("0730");
  await form.getByLabel("Start time").press("Tab");
  await expect(form.getByLabel("End time")).toHaveValue("07:50");
  await form.getByRole("button", { name: "Add booking" }).click();
  await expect(form).toBeHidden();

  await page.getByRole("button", { name: /^07:30 Basic Flow/ }).click();
  const details = page.getByRole("dialog");
  await details.getByRole("button", { name: "Mark as arrived" }).click();
  await details.getByLabel("Issue").fill("Sore throat");
  await details.getByRole("button", { name: "Finish visit" }).click();
  await expect(details.getByText("This visit is finished")).toBeVisible();

  await details.getByRole("link", { name: "Basic Flow" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Basic Flow" }),
  ).toBeVisible();
  await expect(page.getByText("Sore throat")).toBeVisible();
});

test("a new patient can be added and found again", async ({ page }) => {
  await page.goto("/patients");
  await page.getByRole("button", { name: "Add a patient" }).click();

  const form = page.getByRole("dialog", { name: "Add a patient" });
  await form.getByLabel("Full name").fill("Basic Flow");
  await form.getByRole("button", { name: "Add patient" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Basic Flow" }),
  ).toBeVisible();

  const menu = page.getByRole("navigation", { name: "Main" });
  await menu.getByRole("link", { name: "Patients" }).click();
  await page.getByRole("searchbox").fill("basic");
  await expect(page.getByRole("link", { name: "Basic Flow" })).toBeVisible();
  await expect(page.getByText("1 patient found.")).toBeVisible();
});
