import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TodaySummary } from "@/components/calendar/today-summary";
import { getSessions } from "@/lib/diary/schedule";
import type { Appointment } from "@/lib/diary/types";
import { getVisits } from "@/lib/diary/visits";

import {
  at,
  createAppointment,
  createTestDiary,
  NORTH_ID,
  SOUTH_ID,
  TODAY,
} from "../support/test-diary";

function createVisitAt(
  start: string,
  status: Appointment["status"],
  locationId = NORTH_ID,
): Appointment {
  const startsAt = at(TODAY, start);
  const twentyMinutes = 20 * 60 * 1000;
  return createAppointment({
    id: startsAt,
    startsAt,
    endsAt: startsAt + twentyMinutes,
    status,
    locationId,
  });
}

function getSummary(appointments: Appointment[], timeOfDay: string) {
  const diary = createTestDiary({ appointments });
  const { container } = render(
    <TodaySummary
      visits={getVisits(diary, TODAY, 1)}
      sessions={getSessions(diary, TODAY)}
      showsLocations
      now={at(TODAY, timeOfDay)}
    />,
  );
  return container.textContent;
}

describe("TodaySummary", () => {
  it("counts where each visit of today is", () => {
    const summary = getSummary(
      [
        createVisitAt("09:00", "completed"),
        createVisitAt("09:20", "no_show"),
        createVisitAt("09:40", "booked"),
        createVisitAt("10:00", "arrived"),
        createVisitAt("11:00", "booked"),
      ],
      "10:05",
    );
    expect(summary).toBe(
      "Today: 1 waiting, 1 not arrived, 1 still to come, 1 finished, 1 no-show. At North Clinic now.",
    );
  });

  it("names the next two moves to another location", () => {
    const summary = getSummary(
      [
        createVisitAt("10:00", "arrived"),
        createVisitAt("11:00", "booked", SOUTH_ID),
        createVisitAt("14:00", "booked"),
        createVisitAt("15:00", "booked", SOUTH_ID),
      ],
      "10:05",
    );
    expect(summary).toContain(
      "At North Clinic now. Next: South Clinic at 11:00, then back to North Clinic at 14:00.",
    );
  });

  it("says when nothing is booked or left", () => {
    expect(getSummary([], "20:00")).toBe(
      "Today: no bookings. No more consultations today.",
    );
  });
});
