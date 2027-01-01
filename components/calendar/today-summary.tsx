import { findSessionAt, type Session } from "@/lib/diary/schedule";
import { getTimeOfDay } from "@/lib/diary/time";
import type { Location } from "@/lib/diary/types";
import type { Visit } from "@/lib/diary/visits";

type TodaySummaryProps = {
  /** Every visit of today, at any location, earliest first. */
  visits: Visit[];
  sessions: Session[];
  /** False when there is only one location, so its name says nothing. */
  showsLocations: boolean;
  now: number;
};

/** How far today has got, and where the doctor has to be next. */
export function TodaySummary({
  visits,
  sessions,
  showsLocations,
  now,
}: TodaySummaryProps) {
  return (
    <p>
      <span className="font-semibold">Today: {summariseDay(visits, now)}</span>
      {showsLocations ? ` ${describeWhereabouts(visits, sessions, now)}` : null}
    </p>
  );
}

/** Where the doctor is now, and the next two moves to another location. */
function describeWhereabouts(
  visits: Visit[],
  sessions: Session[],
  now: number,
): string {
  const timeOfDay = getTimeOfDay(now);
  const lastVisit = visits.findLast(
    (visit) => visit.appointment.startsAt <= now,
  );
  const session = findSessionAt(sessions, timeOfDay);
  const isInVisit = lastVisit && lastVisit.appointment.endsAt > now;

  // Outside working hours, the doctor can be anywhere.
  let currentLocation: Location | null = null;
  if (isInVisit || session) {
    currentLocation = lastVisit?.location ?? session?.location ?? null;
  }

  const moves: string[] = [];
  const seenLocationIds = new Set(
    visits
      .filter((visit) => visit.appointment.startsAt <= now)
      .map((visit) => visit.location.id),
  );
  let locationId = currentLocation ? currentLocation.id : null;
  for (const { appointment, location } of visits) {
    const isStillToCome =
      appointment.startsAt > now && appointment.status !== "no_show";
    if (!isStillToCome || location.id === locationId) continue;

    const name = seenLocationIds.has(location.id)
      ? `back to ${location.name}`
      : location.name;
    moves.push(`${name} at ${getTimeOfDay(appointment.startsAt)}`);
    seenLocationIds.add(location.id);
    locationId = location.id;
  }

  const nextMoves = moves.slice(0, 2).join(", then ");
  if (currentLocation) {
    const current = `At ${currentLocation.name} now`;
    return nextMoves ? `${current}. Next: ${nextMoves}.` : `${current}.`;
  }
  return nextMoves ? `Next: ${nextMoves}.` : "No more consultations today.";
}

function summariseDay(visits: Visit[], now: number): string {
  if (visits.length === 0) return "no bookings.";

  let waiting = 0;
  let notArrived = 0;
  let leftToSee = 0;
  let finished = 0;
  let noShow = 0;
  for (const { appointment } of visits) {
    const { status, startsAt } = appointment;
    if (status === "arrived") waiting += 1;
    if (status === "booked" && startsAt <= now) notArrived += 1;
    if (status === "booked" && startsAt > now) leftToSee += 1;
    if (status === "completed") finished += 1;
    if (status === "no_show") noShow += 1;
  }

  const parts = [`${waiting} waiting`];
  if (notArrived > 0) parts.push(`${notArrived} not arrived`);
  parts.push(`${leftToSee} still to come`, `${finished} finished`);
  if (noShow > 0) parts.push(`${noShow} no-show`);
  return `${parts.join(", ")}.`;
}
