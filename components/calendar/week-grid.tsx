import Link from "next/link";

import { getVisitTiming } from "@/lib/diary/status";
import {
  addDays,
  formatDay,
  getDay,
  getTimeOfDay,
  getWeekday,
} from "@/lib/diary/time";
import type { TimeOff, WorkingHours } from "@/lib/diary/types";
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
  workingHours: WorkingHours[];
  timeOff: TimeOff[];
  now: number;
};

export function WeekGrid({
  monday,
  visits,
  workingHours,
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
        {days.map((day) => (
          <Link
            key={day}
            href={getDayHref(day)}
            className={cn(
              "border-b border-l px-2 py-2.5 font-semibold underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
              day === today && "bg-accent",
            )}
          >
            {formatDay(day, {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </Link>
        ))}
        <HourLabels />
        {days.map((day) => (
          <DayColumn
            key={day}
            day={day}
            visits={visits.filter(
              (visit) => getDay(visit.appointment.startsAt) === day,
            )}
            workingHours={workingHours.filter(
              (hours) => hours.weekday === getWeekday(day),
            )}
            timeOff={timeOff.filter((block) => getDay(block.startsAt) === day)}
            now={now}
          />
        ))}
      </div>
    </div>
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
  workingHours: WorkingHours[];
  timeOff: TimeOff[];
  now: number;
};

function DayColumn({
  day,
  visits,
  workingHours,
  timeOff,
  now,
}: DayColumnProps) {
  return (
    <div
      className="relative border-l bg-closed"
      style={{ height: CALENDAR_HEIGHT }}
    >
      {workingHours.map((hours) => (
        <div
          key={hours.id}
          className="absolute inset-x-0 bg-card"
          style={getPosition(hours.start, hours.end)}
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
      {visits.map((visit) => (
        <CalendarVisit
          key={visit.appointment.id}
          appointment={visit.appointment}
          patient={visit.patient}
          visitTypeName={visit.visitType.name}
          consultation={visit.consultation}
          timing={getVisitTiming(visit.appointment.startsAt, now)}
          today={getDay(now)}
        />
      ))}
    </div>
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
