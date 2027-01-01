import { describe, expect, it } from "vitest";

import {
  canEditBooking,
  canWriteDetails,
  getAllowedChanges,
  getCurrentStatus,
  getVisitTiming,
  type VisitTiming,
} from "@/lib/diary/status";
import type { AppointmentStatus } from "@/lib/diary/types";

import { at, TODAY } from "../support/test-diary";

const TIMINGS: VisitTiming[] = [
  "earlier_day",
  "started",
  "later_today",
  "later_day",
];
const STATUSES: AppointmentStatus[] = [
  "booked",
  "arrived",
  "completed",
  "no_show",
  "cancelled",
];

describe("getVisitTiming", () => {
  const now = at(TODAY, "10:00");

  it.each([
    ["2026-03-10", "23:59", "earlier_day"],
    ["2026-03-11", "00:00", "started"],
    ["2026-03-11", "10:00", "started"],
    ["2026-03-11", "10:01", "later_today"],
    ["2026-03-11", "23:59", "later_today"],
    ["2026-03-12", "00:00", "later_day"],
  ])("%s at %s is %s", (day, timeOfDay, timing) => {
    expect(getVisitTiming(at(day, timeOfDay), now)).toBe(timing);
  });
});

describe("getAllowedChanges", () => {
  const ALLOWED: Record<
    AppointmentStatus,
    Record<VisitTiming, AppointmentStatus[]>
  > = {
    booked: {
      earlier_day: ["completed", "no_show"],
      started: ["arrived", "completed", "no_show"],
      later_today: ["arrived", "cancelled"],
      later_day: ["cancelled"],
    },
    arrived: {
      earlier_day: [],
      started: ["completed", "booked"],
      later_today: ["completed", "booked"],
      later_day: ["completed", "booked"],
    },
    completed: {
      earlier_day: [],
      started: ["booked"],
      later_today: ["booked"],
      later_day: ["booked"],
    },
    no_show: {
      earlier_day: [],
      started: ["booked"],
      later_today: ["booked"],
      later_day: ["booked"],
    },
    cancelled: {
      earlier_day: [],
      started: [],
      later_today: [],
      later_day: [],
    },
  };

  for (const status of STATUSES) {
    for (const timing of TIMINGS) {
      const expected = ALLOWED[status][timing];
      it(`${status}, ${timing}: ${expected.join(", ") || "nothing"}`, () => {
        expect(getAllowedChanges(status, timing)).toEqual(expected);
      });
    }
  }
});

describe("what can be changed", () => {
  it("lets only a booked visit be edited, until its day is over", () => {
    const editable: string[] = [];
    for (const status of STATUSES) {
      for (const timing of TIMINGS) {
        if (canEditBooking(status, timing)) editable.push(`${status} ${timing}`);
      }
    }

    expect(editable).toEqual([
      "booked started",
      "booked later_today",
      "booked later_day",
    ]);
  });

  it("lets notes be written only while the patient is there", () => {
    const writable: string[] = [];
    for (const status of STATUSES) {
      for (const timing of TIMINGS) {
        if (canWriteDetails(status, timing)) writable.push(`${status} ${timing}`);
      }
    }

    expect(writable).toEqual([
      "arrived started",
      "arrived later_today",
      "arrived later_day",
    ]);
  });
});

describe("getCurrentStatus", () => {
  it("finishes a visit that was left as arrived on an earlier day", () => {
    expect(getCurrentStatus("arrived", "earlier_day")).toBe("completed");
  });

  it("leaves everything else as it is", () => {
    expect(getCurrentStatus("arrived", "started")).toBe("arrived");
    expect(getCurrentStatus("booked", "earlier_day")).toBe("booked");
  });
});
