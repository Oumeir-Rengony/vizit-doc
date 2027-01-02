import { test as setup } from "@playwright/test";

import {
  expectCalendar,
  SESSION_FILE,
  signIn,
  TEST_DOCTOR_EMAIL,
  TEST_PASSWORD,
} from "./accounts";

// Signs in once, so that the other tests can start inside the diary.
setup("sign in as the test doctor", async ({ page }) => {
  await signIn(page, TEST_DOCTOR_EMAIL, TEST_PASSWORD);
  await expectCalendar(page);
  await page.context().storageState({ path: SESSION_FILE });
});
