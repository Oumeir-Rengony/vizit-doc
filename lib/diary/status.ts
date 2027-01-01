import { getDay } from "./time";
import type { AppointmentStatus } from "./types";

/** Where a booking is, compared with the current time. */
export type VisitTiming =
  "earlier_day" | "started" | "later_today" | "later_day";

export function getVisitTiming(startsAt: number, now: number): VisitTiming {
  const visitDay = getDay(startsAt);
  const today = getDay(now);

  if (visitDay < today) return "earlier_day";
  if (startsAt <= now) return "started";
  if (visitDay === today) return "later_today";
  return "later_day";
}

/**
 * Someone still marked as arrived when the day ended is no longer waiting, so
 * their visit counts as finished.
 */
export function getCurrentStatus(
  status: AppointmentStatus,
  timing: VisitTiming,
): AppointmentStatus {
  if (status === "arrived" && timing === "earlier_day") return "completed";
  return status;
}

/** A booking can be moved until the patient arrives or the day is over. */
export function canEditBooking(
  status: AppointmentStatus,
  timing: VisitTiming,
): boolean {
  return status === "booked" && timing !== "earlier_day";
}

/**
 * The notes and the fee can only change while the patient is here, so that
 * nobody changes the history by accident.
 */
export function canWriteDetails(
  status: AppointmentStatus,
  timing: VisitTiming,
): boolean {
  return status === "arrived" && timing !== "earlier_day";
}

/** What a booking can change to. The buttons and the actions both use this. */
export function getAllowedChanges(
  status: AppointmentStatus,
  timing: VisitTiming,
): AppointmentStatus[] {
  if (status === "cancelled") return [];

  // On an earlier day nobody can arrive any more. A visit that was left open
  // can still be closed, once, and then it is history.
  if (timing === "earlier_day") {
    return status === "booked" ? ["completed", "no_show"] : [];
  }

  // Undo always goes back to booked, so the doctor can choose again.
  if (status === "arrived") return ["completed", "booked"];
  if (status === "completed" || status === "no_show") return ["booked"];

  // A patient who has already been seen can go straight to completed.
  if (timing === "started") return ["arrived", "completed", "no_show"];
  // Patients often come early, but not on an earlier day.
  if (timing === "later_today") return ["arrived", "cancelled"];
  return ["cancelled"];
}
