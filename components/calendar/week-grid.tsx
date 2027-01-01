import Link from "next/link";

import type { Session } from "@/lib/diary/schedule";
import { getVisitTiming } from "@/lib/diary/status";
import { addDays, formatDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { Break, Clinic, TimeOff } from "@/lib/diary/types";
import type { Visit } from "@/lib/diary/visits";
import { getDayHref } from "@/lib/hrefs";
import { cn } from "@/lib/utils";

import {
  CALENDAR_HEIGHT,
  FIRST_HOUR,
  getOffset,
  getPosition,
  getPositionOfTimes,
  HOUR_HEIGHT,
  LAST_HOUR,
} from "./calendar-scale";
import { CalendarVisit } from "./calendar-visit";

const DAY_NUMBERS = [0, 1, 2, 3, 4, 5, 6];

// Every hour except the first and last, which are the edges of the calendar.
const LABELLED_HOURS = Array.from(
  { length: LAST_HOUR - FIRST_HOUR - 1 },
  (_, index) => FIRST_HOUR + index + 1,
);

type WeekGridProps = {
  monday: string;
  visits: Visit[];
  /** When the doctor works on each day of the week, starting on Monday. */
  sessionsByDay: Session[][];
  /** Null when every location is shown. */
  selectedClinicId: number | null;
  /** False when there is only one location, so its name says nothing. */
  showsLocations: boolean;
  timeOff: TimeOff[];
  now: number;
};

export function WeekGrid({
  monday,
  visits,
  sessionsByDay,
  selectedClinicId,
  showsLocations,
  timeOff,
  now,
}: WeekGridProps) {
  const today = getDay(now);
  const days = DAY_NUMBERS.map((dayNumber) => addDays(monday, dayNumber));

  return (
    // Focusable, so that keyboard users can scroll it on a small screen.
    <div
      role="region"
      aria-label="Week calendar"
      tabIndex={0}
      className="overflow-x-auto rounded-xl border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      <div className="grid min-w-[60rem] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
        <div className="sticky left-0 z-20 border-b bg-card" />
        {days.map((day, index) => (
          <DayHeading
            key={day}
            day={day}
            isToday={day === today}
            selectedClinicId={selectedClinicId}
            locations={
              showsLocations
                ? describeLocations(
                    visits.filter(
                      (visit) => getDay(visit.appointment.startsAt) === day,
                    ),
                    sessionsByDay[index],
                  )
                : null
            }
          />
        ))}
        <HourLabels />
        {days.map((day, index) => (
          <DayColumn
            key={day}
            day={day}
            visits={visits.filter(
              (visit) => getDay(visit.appointment.startsAt) === day,
            )}
            sessions={sessionsByDay[index]}
            selectedClinicId={selectedClinicId}
            showsLocations={showsLocations}
            timeOff={timeOff.filter((block) => getDay(block.startsAt) === day)}
            now={now}
          />
        ))}
      </div>
    </div>
  );
}

/** Where the bookings of a day are, or where the doctor usually is. */
function describeLocations(visits: Visit[], sessions: Session[]): string {
  if (visits.length > 0) {
    const names = new Set(visits.map((visit) => visit.clinic.name));
    return [...names].join(", ");
  }
  if (sessions.length === 0) return "Not working";

  const usualNames = new Set(sessions.map((session) => session.clinic.name));
  return `Usually ${[...usualNames].join(", ")}`;
}

type DayHeadingProps = {
  day: string;
  isToday: boolean;
  selectedClinicId: number | null;
  /** Null when there is only one location. */
  locations: string | null;
};

/** The date, and where the doctor is that day. Opens the day. */
function DayHeading({
  day,
  isToday,
  selectedClinicId,
  locations,
}: DayHeadingProps) {
  return (
    <Link
      href={getDayHref(day, selectedClinicId)}
      className={cn(
        "group border-b border-l px-2 py-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
        isToday && "bg-accent",
      )}
    >
      <span className="block font-semibold underline underline-offset-4 group-hover:decoration-2">
        {formatDay(day, { weekday: "short", day: "numeric", month: "short" })}
      </span>
      {locations ? (
        <span className="mt-1 block text-xs text-muted-foreground">
          {locations}
        </span>
      ) : null}
    </Link>
  );
}

function HourLabels() {
  return (
    <div
      className="sticky left-0 z-20 bg-card"
      style={{ height: CALENDAR_HEIGHT }}
    >
      {LABELLED_HOURS.map((hour) => (
        <span
          key={hour}
          className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
          style={{ top: (hour - FIRST_HOUR) * HOUR_HEIGHT }}
        >
          {hour}:00
        </span>
      ))}
    </div>
  );
}

type DayColumnProps = {
  day: string;
  visits: Visit[];
  sessions: Session[];
  selectedClinicId: number | null;
  showsLocations: boolean;
  timeOff: TimeOff[];
  now: number;
};

function DayColumn({
  day,
  visits,
  sessions,
  selectedClinicId,
  showsLocations,
  timeOff,
  now,
}: DayColumnProps) {
  function isShown(clinicId: number): boolean {
    return selectedClinicId === null || selectedClinicId === clinicId;
  }

  return (
    <div
      className="relative border-l bg-closed"
      style={{ height: CALENDAR_HEIGHT }}
    >
      {sessions.map((session) => (
        <div
          key={session.id}
          className="absolute inset-x-0 bg-card"
          style={getPosition(session.start, session.end)}
        />
      ))}
      {LABELLED_HOURS.map((hour) => (
        <div
          key={hour}
          aria-hidden
          className="absolute inset-x-0 border-t"
          style={{ top: (hour - FIRST_HOUR) * HOUR_HEIGHT }}
        />
      ))}
      {sessions.map((session) => (
        <SessionBreaks key={session.id} breaks={session.breaks} />
      ))}
      {timeOff.map((block) => (
        <p
          key={block.id}
          className="blocked-stripes absolute inset-x-0 overflow-hidden px-2 text-xs"
          style={getPositionOfTimes(block.startsAt, block.endsAt)}
        >
          {block.reason || "Blocked"}
        </p>
      ))}
      {day === getDay(now) ? <NowLine now={now} /> : null}
      {visits.map((visit) =>
        isShown(visit.clinic.id) ? (
          <CalendarVisit
            key={visit.appointment.id}
            appointment={visit.appointment}
            patient={visit.patient}
            visitTypeName={visit.visitType.name}
            clinic={visit.clinic}
            showsLocation={showsLocations}
            consultation={visit.consultation}
            timing={getVisitTiming(visit.appointment.startsAt, now)}
            today={getDay(now)}
          />
        ) : (
          <BusyTime
            key={visit.appointment.id}
            startsAt={visit.appointment.startsAt}
            endsAt={visit.appointment.endsAt}
            clinic={visit.clinic}
          />
        ),
      )}
    </div>
  );
}

/** Looks closed, with a note that says why, such as "Lunch". */
function SessionBreaks({ breaks }: { breaks: Break[] }) {
  return breaks.map(({ start, end, note }) => (
    <p
      key={start}
      className="absolute inset-x-0 overflow-hidden bg-closed px-2 text-xs text-muted-foreground"
      style={getPosition(start, end)}
    >
      {note || "Break"}
    </p>
  ));
}

type BusyTimeProps = { startsAt: number; endsAt: number; clinic: Clinic };

/** A booking at another location. It shows that the time is not free. */
function BusyTime({ startsAt, endsAt, clinic }: BusyTimeProps) {
  return (
    <p
      className="absolute inset-x-1 flex items-start justify-between rounded-sm bg-elsewhere px-1 text-xs leading-[1.125rem] text-elsewhere-foreground outline -outline-offset-1 outline-elsewhere-border"
      style={getPositionOfTimes(startsAt, endsAt)}
    >
      <span>
        {getTimeOfDay(startsAt)} Busy
        <span className="sr-only"> at {clinic.name}</span>
      </span>
      <span aria-hidden className="shrink-0 font-semibold">
        {clinic.shortName}
      </span>
    </p>
  );
}

function NowLine({ now }: { now: number }) {
  const offset = getOffset(getTimeOfDay(now));
  const isInView = offset > 0 && offset < CALENDAR_HEIGHT;
  if (!isInView) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 h-1 -translate-y-1/2 bg-waiting ring-1 ring-foreground/40"
      style={{ top: offset }}
    />
  );
}
