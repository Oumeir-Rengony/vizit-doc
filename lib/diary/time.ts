export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

// Mauritius is four hours ahead of UTC all year. The diary always shows
// Mauritius time, wherever the browser is.
const TIME_ZONE = "Indian/Mauritius";
const MAURITIUS_OFFSET_MS = 4 * HOUR_MS;

/** The day of a point in time, as "2026-12-28". */
export function getDay(time: number): string {
  return new Date(time + MAURITIUS_OFFSET_MS).toISOString().slice(0, 10);
}

/** The time of day of a point in time, as "09:45". */
export function getTimeOfDay(time: number): string {
  return new Date(time + MAURITIUS_OFFSET_MS).toISOString().slice(11, 16);
}

/** The point in time of a day and a time of day. */
export function toTime(day: string, timeOfDay: string): number {
  return Date.parse(`${day}T${timeOfDay}:00+04:00`);
}

export function addDays(day: string, dayCount: number): string {
  const date = new Date(Date.parse(`${day}T00:00:00Z`) + dayCount * DAY_MS);
  return date.toISOString().slice(0, 10);
}

/** 0 is Sunday. */
export function getWeekday(day: string): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}

/** The Monday of the week that contains the day. */
export function getMonday(day: string): string {
  const daysSinceMonday = (getWeekday(day) + 6) % 7;
  return addDays(day, -daysSinceMonday);
}

export function getDaysBetween(firstDay: string, secondDay: string): number {
  return Math.round((Date.parse(secondDay) - Date.parse(firstDay)) / DAY_MS);
}

export function isDay(text: string | null): text is string {
  if (text === null) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  return !Number.isNaN(Date.parse(text));
}

export function isTimeOfDay(text: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
}

/** Minutes since midnight, for a time such as "08:30". */
export function toMinutes(timeOfDay: string): number {
  const [hours, minutes] = timeOfDay.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Such as "08:50", for 20 minutes after "08:30". Continues after midnight. */
export function addMinutes(timeOfDay: string, minutes: number): string {
  const totalMinutes = (toMinutes(timeOfDay) + minutes) % (24 * 60);
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function formatDay(
  day: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    ...options,
  });
  return formatter.format(toTime(day, "12:00"));
}

/** Such as "Monday 28 December". */
export function formatLongDay(day: string): string {
  const weekday = formatDay(day, { weekday: "long" });
  const date = formatDay(day, { day: "numeric", month: "long" });
  return `${weekday} ${date}`;
}

/** Such as "28 Dec 2026". */
export function formatDate(day: string): string {
  return formatDay(day, { day: "numeric", month: "short", year: "numeric" });
}

export function getAgeInYears(dateOfBirth: string, today: string): number {
  const years = Number(today.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  const hadBirthdayThisYear = today.slice(5) >= dateOfBirth.slice(5);
  return hadBirthdayThisYear ? years : years - 1;
}

export function formatAge(dateOfBirth: string, today: string): string {
  const years = getAgeInYears(dateOfBirth, today);
  if (years < 1) return "Under 1 year old";
  if (years === 1) return "1 year old";
  return `${years} years old`;
}
