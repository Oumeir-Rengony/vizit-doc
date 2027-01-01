import { describe, expect, it } from "vitest";

import {
  CALENDAR_HEIGHT,
  getHoursFromTop,
  getPosition,
} from "@/components/calendar/calendar-scale";
import {
  describeBreaks,
  findNearestSession,
  findSessionAt,
  getBreaksDuring,
  getSessions,
  getTimeOffDuring,
} from "@/lib/diary/schedule";
import type { WorkingHours } from "@/lib/diary/types";

import {
  at,
  createTestDiary,
  NORTH_ID,
  SOUTH_ID,
  TODAY,
} from "../support/test-diary";

const MORNING: WorkingHours = {
  id: 41,
  locationId: NORTH_ID,
  weekday: 3,
  start: "09:00",
  end: "12:00",
  breaks: [{ start: "10:00", end: "10:15", note: "" }],
};
const EVENING: WorkingHours = {
  id: 42,
  locationId: SOUTH_ID,
  weekday: 3,
  start: "16:00",
  end: "19:00",
  breaks: [],
};
const diary = createTestDiary({ workingHours: [EVENING, MORNING] });
const sessions = getSessions(diary, TODAY);

describe("sessions", () => {
  it("lists the hours of that weekday, earliest first", () => {
    expect(
      sessions.map(({ start, location }) => [start, location.name]),
    ).toEqual([
      ["09:00", "North Clinic"],
      ["16:00", "South Clinic"],
    ]);
    expect(getSessions(diary, "2026-03-12")).toEqual([]);
  });

  it("includes the start of a session but not its end", () => {
    expect(findSessionAt(sessions, "09:00")?.id).toBe(41);
    expect(findSessionAt(sessions, "12:00")).toBeUndefined();
  });

  it("finds the current session, else the next, else the last", () => {
    expect(findNearestSession(sessions, "10:00")?.id).toBe(41);
    expect(findNearestSession(sessions, "13:00")?.id).toBe(42);
    expect(findNearestSession(sessions, "21:00")?.id).toBe(42);
    expect(findNearestSession([], "10:00")).toBeUndefined();
  });
});

describe("time that cannot be booked", () => {
  function countBreaks(start: string, end: string): number {
    const startsAt = at(TODAY, start);
    return getBreaksDuring(sessions, TODAY, startsAt, at(TODAY, end)).length;
  }

  it("finds a break that overlaps, not one that only touches", () => {
    expect(countBreaks("09:50", "10:05")).toBe(1);
    expect(countBreaks("09:40", "10:00")).toBe(0);
    expect(countBreaks("10:15", "10:30")).toBe(0);
  });

  it("finds blocked time that overlaps, not time that only touches", () => {
    const block = {
      id: 1,
      startsAt: at(TODAY, "14:00"),
      endsAt: at(TODAY, "15:00"),
      reason: "",
    };
    function getOverlap(start: string, end: string) {
      return getTimeOffDuring([block], at(TODAY, start), at(TODAY, end));
    }

    expect(getOverlap("14:30", "14:40")).toEqual([block]);
    expect(getOverlap("13:00", "16:00")).toEqual([block]);
    expect(getOverlap("13:40", "14:00")).toEqual([]);
    expect(getOverlap("15:00", "15:20")).toEqual([]);
  });

  it("describes breaks with and without a note", () => {
    const breaks = [
      { start: "10:00", end: "10:15", note: "" },
      { start: "12:30", end: "13:30", note: "Lunch" },
    ];
    expect(describeBreaks(breaks)).toBe(
      "Break 10:00 to 10:15, Lunch 12:30 to 13:30",
    );
  });
});

describe("calendar scale", () => {
  it("places a time in hours from 07:00", () => {
    expect(getHoursFromTop("08:30")).toBe(1.5);
  });

  it("keeps times outside the calendar at its edges", () => {
    expect(getHoursFromTop("05:00")).toBe(0);
    expect(getHoursFromTop("22:00")).toBe(13);
  });

  it("gives a booking its place and height", () => {
    expect(getPosition("08:30", "09:30")).toEqual({
      top: "calc(var(--hour-height) * 1.5)",
      height: "max(calc(var(--hour-height) * 1), 18px)",
    });
    expect(CALENDAR_HEIGHT).toBe("calc(var(--hour-height) * 13)");
  });
});
