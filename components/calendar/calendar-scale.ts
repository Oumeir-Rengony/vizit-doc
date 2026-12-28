import { getTimeOfDay, toMinutes } from "@/lib/diary/time";

export const FIRST_HOUR = 7;
export const LAST_HOUR = 20;
export const HOUR_HEIGHT = 76;
export const CALENDAR_HEIGHT = (LAST_HOUR - FIRST_HOUR) * HOUR_HEIGHT;

// Room for one line of text, even for a very short booking.
const SMALLEST_HEIGHT = 18;

export type CalendarPosition = { top: number; height: number };

/** How far down the calendar a time such as "08:30" is, in pixels. */
export function getOffset(timeOfDay: string): number {
  const hoursFromTop = toMinutes(timeOfDay) / 60 - FIRST_HOUR;
  const offset = hoursFromTop * HOUR_HEIGHT;
  return Math.min(Math.max(offset, 0), CALENDAR_HEIGHT);
}

export function getPosition(start: string, end: string): CalendarPosition {
  const top = getOffset(start);
  const height = Math.max(getOffset(end) - top, SMALLEST_HEIGHT);
  return { top, height };
}

export function getPositionOfTimes(
  startsAt: number,
  endsAt: number,
): CalendarPosition {
  return getPosition(getTimeOfDay(startsAt), getTimeOfDay(endsAt));
}
