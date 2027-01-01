import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VisitQuestion } from "@/components/bookings/visit-question";
import type { VisitTiming } from "@/lib/diary/status";
import type { AppointmentStatus } from "@/lib/diary/types";

import { createAppointment } from "../support/test-diary";

describe("VisitQuestion", () => {
  it.each<[AppointmentStatus, VisitTiming, string, string[]]>([
    ["booked", "later_day", "", ["Cancel booking"]],
    [
      "booked",
      "later_today",
      "Is Anna here?",
      ["Mark as arrived", "Cancel booking"],
    ],
    [
      "booked",
      "started",
      "Did Anna come?",
      ["Arrived", "Already seen", "No-show"],
    ],
    ["booked", "earlier_day", "Did Anna come?", ["Finished", "No-show"]],
    ["arrived", "started", "Anna is waiting", ["Finish visit", "Undo"]],
    ["completed", "started", "This visit is finished", ["Undo"]],
    ["completed", "earlier_day", "This visit is finished", []],
    ["no_show", "started", "Anna didn't come", ["Undo"]],
  ])("%s, %s: %s", (status, timing, question, answers) => {
    const { container } = render(
      <VisitQuestion
        appointment={createAppointment({ status })}
        patientName="Anna"
        status={status}
        timing={timing}
      />,
    );

    const buttons = screen.queryAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(answers);
    expect(container.textContent).toBe(question + answers.join(""));
  });
});
