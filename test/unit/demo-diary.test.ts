import { describe, expect, it } from "vitest";

import { createDemoDiary } from "@/lib/diary/demo-diary";
import { getBreaksDuring, getSessions } from "@/lib/diary/schedule";
import { getDay } from "@/lib/diary/time";
import { getVisits } from "@/lib/diary/visits";

import { at } from "../support/test-diary";

// The demo data is placed around the current day, and each weekday has its own
// hours. Checking a whole week finds a problem that only shows on some days.
const DAYS = [
  "2026-03-09",
  "2026-03-10",
  "2026-03-11",
  "2026-03-12",
  "2026-03-13",
  "2026-03-14",
  "2026-03-15",
];

describe.each(DAYS)("demo diary opened on %s", (day) => {
  const now = at(day, "11:00");
  const diary = createDemoDiary(now);

  it("has bookings on that day, and every record they point to", () => {
    expect(getVisits(diary, day, 1).length).toBeGreaterThan(0);
    expect(() => getVisits(diary, "2024-01-01", 1000)).not.toThrow();
  });

  it("has no bookings at the same time", () => {
    const visits = getVisits(diary, "2024-01-01", 1000);
    const overlaps = visits.filter(
      (visit, index) =>
        index > 0 &&
        visits[index - 1].appointment.endsAt > visit.appointment.startsAt,
    );
    expect(overlaps).toEqual([]);
  });

  it("has no bookings during a break", () => {
    for (const { startsAt, endsAt } of diary.appointments) {
      const bookedDay = getDay(startsAt);
      const isOldHistory = bookedDay < "2026-02-20";
      if (isOldHistory) continue;

      const sessions = getSessions(diary, bookedDay);
      expect(getBreaksDuring(sessions, bookedDay, startsAt, endsAt)).toEqual([]);
    }
  });

  it("has finished what has started, and nothing else", () => {
    for (const { startsAt, status } of diary.appointments) {
      if (startsAt < now) {
        expect(["completed", "no_show"]).toContain(status);
      } else {
        expect(status).toBe("booked");
      }
    }
  });

  it("gives every record its own ID, below the next one", () => {
    const ids = [
      ...diary.appointments,
      ...diary.consultations,
      ...diary.workingHours,
    ].map((record) => record.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(Math.max(...ids)).toBeLessThan(diary.nextId);
  });
});
