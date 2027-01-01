import type { Session } from "@/lib/diary/schedule";
import { getVisitTiming } from "@/lib/diary/status";
import { formatDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { Break, Location, TimeOff } from "@/lib/diary/types";
import type { Visit } from "@/lib/diary/visits";
import { cn } from "@/lib/utils";

import { CalendarBlockedTime } from "./calendar-blocked-time";
import {
  CALENDAR_HEIGHT,
  FIRST_HOUR,
  getHeightOfHours,
  getHoursFromTop,
  getPlacement,
  getPosition,
  getPositionOfTimes,
  LAST_HOUR,
  SCALE_CLASSES,
  type TimePlacement,
} from "./calendar-scale";
import { CalendarVisit } from "./calendar-visit";

// Every hour except the first and last, which are the edges of the calendar.
const LABELLED_HOURS = Array.from(
  { length: LAST_HOUR - FIRST_HOUR - 1 },
  (_, index) => FIRST_HOUR + index + 1,
);

type CalendarGridProps = {
  /** One day, or the seven days of a week. */
  days: string[];
  visits: Visit[];
  /** When the doctor works on each of the days. */
  sessionsByDay: Session[][];
  /** Null when every location is shown. */
  selectedLocationId: number | null;
  /** False when there is only one location, so its name says nothing. */
  showsLocations: boolean;
  timeOff: TimeOff[];
  now: number;
};

export function CalendarGrid({
  days,
  visits,
  sessionsByDay,
  selectedLocationId,
  showsLocations,
  timeOff,
  now,
}: CalendarGridProps) {
  const today = getDay(now);
  const isWeek = days.length > 1;
  const nowPlacement = days.includes(today)
    ? getPlacement(getTimeOfDay(now))
    : null;

  return (
    // Focusable, so that keyboard users can scroll it on a small screen.
    <div
      role="region"
      aria-label={isWeek ? "Week calendar" : "Day calendar"}
      tabIndex={0}
      className="overflow-x-auto rounded-xl border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring"
    >
      <div
        className={cn(
          "grid",
          SCALE_CLASSES,
          isWeek
            ? "min-w-[60rem] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]"
            : "grid-cols-[3.5rem_minmax(0,1fr)]",
        )}
      >
        <div className="sticky left-0 z-20 border-b bg-card" />
        {days.map((day, index) => (
          <DayHeading
            key={day}
            day={day}
            isToday={day === today}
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
        {nowPlacement === "before" ? (
          <NowStrip days={days} now={now} placement="before" />
        ) : null}
        <HourLabels now={now} nowPlacement={nowPlacement} />
        {days.map((day, index) => (
          <DayColumn
            key={day}
            day={day}
            visits={visits.filter(
              (visit) => getDay(visit.appointment.startsAt) === day,
            )}
            sessions={sessionsByDay[index]}
            selectedLocationId={selectedLocationId}
            showsLocations={showsLocations}
            timeOff={timeOff.filter((block) => getDay(block.startsAt) === day)}
            now={now}
            showsNowLine={nowPlacement === "within"}
          />
        ))}
        {nowPlacement === "after" ? (
          <NowStrip days={days} now={now} placement="after" />
        ) : null}
      </div>
    </div>
  );
}

/** Where the bookings of a day are, or where the doctor usually is. */
function describeLocations(visits: Visit[], sessions: Session[]): string {
  if (visits.length > 0) {
    const names = new Set(visits.map((visit) => visit.location.name));
    return [...names].join(", ");
  }
  if (sessions.length === 0) return "Not working";

  const usualNames = new Set(sessions.map((session) => session.location.name));
  return `Usually ${[...usualNames].join(", ")}`;
}

type DayHeadingProps = {
  day: string;
  isToday: boolean;
  /** Null when there is only one location. */
  locations: string | null;
};

/** The date, and where the doctor is that day. */
function DayHeading({ day, isToday, locations }: DayHeadingProps) {
  return (
    <div
      className={cn("border-b border-l px-2 py-2.5", isToday && "bg-accent")}
    >
      <span className="block font-semibold">
        {formatDay(day, { weekday: "short", day: "numeric", month: "short" })}
      </span>
      {locations ? (
        <span className="mt-1 block text-xs text-muted-foreground">
          {locations}
        </span>
      ) : null}
    </div>
  );
}

type HourLabelsProps = {
  now: number;
  /** Null when today is not shown. */
  nowPlacement: TimePlacement | null;
};

function HourLabels({ now, nowPlacement }: HourLabelsProps) {
  return (
    <div
      className="sticky left-0 z-20 bg-card"
      style={{ height: CALENDAR_HEIGHT }}
    >
      {/* The first and last hour only have room for a label beside a strip. */}
      {nowPlacement === "before" ? <HourLabel hour={FIRST_HOUR} /> : null}
      {LABELLED_HOURS.map((hour) => (
        <HourLabel key={hour} hour={hour} />
      ))}
      {nowPlacement === "after" ? <HourLabel hour={LAST_HOUR} /> : null}
      {nowPlacement === "within" ? <NowLabelAtTime now={now} /> : null}
    </div>
  );
}

function HourLabel({ hour }: { hour: number }) {
  return (
    <span
      className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
      style={{ top: getHeightOfHours(hour - FIRST_HOUR) }}
    >
      {hour}:00
    </span>
  );
}

type DayColumnProps = {
  day: string;
  visits: Visit[];
  sessions: Session[];
  selectedLocationId: number | null;
  showsLocations: boolean;
  timeOff: TimeOff[];
  now: number;
  /** True for every day of the week, because the line crosses all of them. */
  showsNowLine: boolean;
};

function DayColumn({
  day,
  visits,
  sessions,
  selectedLocationId,
  showsLocations,
  timeOff,
  now,
  showsNowLine,
}: DayColumnProps) {
  function isShown(locationId: number): boolean {
    return selectedLocationId === null || selectedLocationId === locationId;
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
          style={{ top: getHeightOfHours(hour - FIRST_HOUR) }}
        />
      ))}
      {sessions.map((session) => (
        <SessionBreaks key={session.id} breaks={session.breaks} />
      ))}
      {timeOff.map((block) => (
        <CalendarBlockedTime key={block.id} block={block} today={getDay(now)} />
      ))}
      {showsNowLine ? (
        <NowLine
          top={getHeightOfHours(getHoursFromTop(getTimeOfDay(now)))}
          isToday={day === getDay(now)}
        />
      ) : null}
      {visits.map((visit) =>
        isShown(visit.location.id) ? (
          <CalendarVisit
            key={visit.appointment.id}
            appointment={visit.appointment}
            patient={visit.patient}
            visitTypeName={visit.visitType ? visit.visitType.name : null}
            location={visit.location}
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
            location={visit.location}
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
      className="absolute inset-x-0 overflow-hidden bg-closed px-2 text-sm md:text-xs text-muted-foreground"
      style={getPosition(start, end)}
    >
      {note || "Break"}
    </p>
  ));
}

type BusyTimeProps = { startsAt: number; endsAt: number; location: Location };

/** A booking at another location. It shows that the time is not free. */
function BusyTime({ startsAt, endsAt, location }: BusyTimeProps) {
  return (
    <p
      className="absolute inset-x-1 flex items-start justify-between rounded-sm bg-elsewhere px-1 text-sm leading-[1.5rem] md:text-xs md:leading-[1.125rem] text-elsewhere-foreground outline -outline-offset-1 outline-elsewhere-border"
      style={getPositionOfTimes(startsAt, endsAt)}
    >
      <span>
        {getTimeOfDay(startsAt)} Busy
        <span className="sr-only"> at {location.name}</span>
      </span>
      <span aria-hidden className="shrink-0 font-semibold">
        {location.shortName}
      </span>
    </p>
  );
}

type NowStripProps = {
  days: string[];
  now: number;
  placement: "before" | "after";
};

/**
 * Keeps the current time in sight before the first hour and after the last
 * one. It is not to scale.
 */
function NowStrip({ days, now, placement }: NowStripProps) {
  const today = getDay(now);

  return (
    <>
      {/* Below the hour labels, because the nearest one reaches into it. */}
      <div className="sticky left-0 z-10 h-11 bg-card">
        <NowLabel now={now} top="50%" />
      </div>
      {days.map((day) => (
        <div
          key={day}
          className={cn(
            "relative border-l bg-closed",
            placement === "before" ? "border-b" : "border-t",
          )}
        >
          <NowLine top="50%" isToday={day === today} />
        </div>
      ))}
    </>
  );
}

function NowLabelAtTime({ now }: { now: number }) {
  const top = getHeightOfHours(getHoursFromTop(getTimeOfDay(now)));
  // Stays inside the calendar just before the last hour ends. Otherwise the
  // calendar would get a vertical scrollbar.
  return <NowLabel now={now} top={`min(${top}, 100% - 0.625rem)`} />;
}

/** The current time, beside the hours. */
function NowLabel({ now, top }: { now: number; top: string }) {
  return (
    <p
      className="absolute right-1 -translate-y-1/2 rounded-sm bg-waiting px-1 text-xs leading-5 font-semibold text-waiting-foreground tabular-nums ring-1 ring-foreground/40"
      style={{ top }}
    >
      <span className="sr-only">Now </span>
      {getTimeOfDay(now)}
    </p>
  );
}

type NowLineProps = { top: string; isToday: boolean };

/** Strong on today. Faint on other days, where it only leads to the label. */
function NowLine({ top, isToday }: NowLineProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 -translate-y-1/2",
        isToday
          ? "h-1 bg-waiting ring-1 ring-foreground/40"
          : "h-px bg-foreground/40",
      )}
      style={{ top }}
    />
  );
}
