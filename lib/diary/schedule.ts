import { getWeekday, toTime } from "./time";
import type { Break, Clinic, Diary, TimeOff } from "./types";

// When the doctor works. Each booking has its own location, so the one here is
// only a suggestion for new bookings.

/** One stretch of work on one date. */
export type Session = {
  id: number;
  /** The usual location. */
  clinic: Clinic;
  start: string;
  end: string;
  breaks: Break[];
};

/** When the doctor works on a date, earliest first. */
export function getSessions(diary: Diary, day: string): Session[] {
  const weekday = getWeekday(day);
  const hoursOfDay = diary.workingHours.filter(
    (hours) => hours.weekday === weekday,
  );

  const sessions: Session[] = [];
  for (const { id, clinicId, start, end, breaks } of hoursOfDay) {
    const clinic = diary.clinics.find((candidate) => candidate.id === clinicId);
    if (!clinic) throw new Error(`Hours ${id} point to a missing location.`);
    sessions.push({ id, clinic, start, end, breaks });
  }

  return sessions.toSorted((first, second) =>
    first.start.localeCompare(second.start),
  );
}

export function findSessionAt(
  sessions: Session[],
  timeOfDay: string,
): Session | undefined {
  return sessions.find(
    (session) => session.start <= timeOfDay && session.end > timeOfDay,
  );
}

/** Such as "08:30 to 12:30, then 16:00 to 19:00, usually at Belle Rose". */
export function describeSessions(sessions: Session[]): string {
  const times = sessions.map(({ start, end }) => `${start} to ${end}`);
  const clinicNames = new Set(sessions.map((session) => session.clinic.name));
  return `${times.join(", then ")}, usually at ${[...clinicNames].join(" and ")}`;
}

/** The breaks on a date that overlap the time between two points. */
export function getBreaksDuring(
  sessions: Session[],
  day: string,
  startsAt: number,
  endsAt: number,
): Break[] {
  const breaks = sessions.flatMap((session) => session.breaks);
  return breaks.filter(
    (pause) =>
      startsAt < toTime(day, pause.end) && endsAt > toTime(day, pause.start),
  );
}

/** The blocked time that overlaps the time between two points. */
export function getTimeOffDuring(
  timeOff: TimeOff[],
  startsAt: number,
  endsAt: number,
): TimeOff[] {
  return timeOff.filter(
    (block) => block.startsAt < endsAt && block.endsAt > startsAt,
  );
}

/** Such as "Lunch 12:30 to 13:30". Empty when there are no breaks. */
export function describeBreaks(breaks: Break[]): string {
  return breaks
    .map(({ start, end, note }) => `${note || "Break"} ${start} to ${end}`)
    .join(", ");
}

/** The session at a time, or else the next one that day, or else the last. */
export function findNearestSession(
  sessions: Session[],
  timeOfDay: string,
): Session | undefined {
  const currentOrNextSession = sessions.find(
    (session) => session.end > timeOfDay,
  );
  return currentOrNextSession ?? sessions.at(-1);
}
