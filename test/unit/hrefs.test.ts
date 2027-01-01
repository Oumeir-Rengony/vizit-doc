import { expect, it } from "vitest";

import { getCalendarHref, getPatientHref, getVisitHref } from "@/lib/hrefs";

it("writes the addresses that the screens read", () => {
  expect(getPatientHref(7)).toBe("/patients/record?id=7");
  expect(getVisitHref(7, 9)).toBe("/patients/record?id=7&visit=9");
  expect(getCalendarHref("2026-03-11", null)).toBe("/?day=2026-03-11");
  expect(getCalendarHref("2026-03-11", 2)).toBe("/?day=2026-03-11&location=2");
});
