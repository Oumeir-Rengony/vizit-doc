import { getTimeOfDay, toMinutes } from "@/lib/diary/time";

export const FIRST_HOUR = 7;
export const LAST_HOUR = 20;

/** Sets the height of an hour. A day on a phone is taller, to suit a finger. */
export const SCALE_CLASSES = "[--hour-height:112px] md:[--hour-height:76px]";
export const CALENDAR_HEIGHT = getHeightOfHours(LAST_HOUR - FIRST_HOUR);

// Room for one line of text, even for a very short booking.
const SMALLEST_HEIGHT = "18px";

/** Where a time is, compared with the hours that the calendar shows. */
export type TimePlacement = "before" | "within" | "after";

export type CalendarPosition = { top: string; height: string };

/** For use inside an element with `SCALE_CLASSES`. */
export function getHeightOfHours(hours: number): string {
  return `calc(var(--hour-height) * ${hours})`;
}

/** How far down the calendar a time such as "08:30" is, in hours. */
export function getHoursFromTop(timeOfDay: string): number {
  const hoursFromTop = toMinutes(timeOfDay) / 60 - FIRST_HOUR;
  return Math.min(Math.max(hoursFromTop, 0), LAST_HOUR - FIRST_HOUR);
}

export function getPlacement(timeOfDay: string): TimePlacement {
  const minutes = toMinutes(timeOfDay);
  if (minutes < FIRST_HOUR * 60) return "before";
  if (minutes >= LAST_HOUR * 60) return "after";
  return "within";
}

export function getPosition(start: string, end: string): CalendarPosition {
  const startHours = getHoursFromTop(start);
  const height = getHeightOfHours(getHoursFromTop(end) - startHours);
  return {
    top: getHeightOfHours(startHours),
    height: `max(${height}, ${SMALLEST_HEIGHT})`,
  };
}

export function getPositionOfTimes(
  startsAt: number,
  endsAt: number,
): CalendarPosition {
  return getPosition(getTimeOfDay(startsAt), getTimeOfDay(endsAt));
}
