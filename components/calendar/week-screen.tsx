"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { AddBookingSheet } from "@/components/bookings/add-booking-sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { unblockTime } from "@/lib/diary/bookings";
import { useNow } from "@/lib/diary/clock";
import { useDiary } from "@/lib/diary/store";
import {
  addDays,
  formatDay,
  formatLongDay,
  getDay,
  getDaysBetween,
  getMonday,
  getTimeOfDay,
  isDay,
} from "@/lib/diary/time";
import type { TimeOff } from "@/lib/diary/types";
import { getVisits, type Visit } from "@/lib/diary/visits";
import { getDayHref, getWeekHref } from "@/lib/hrefs";

import { BlockTimeSheet } from "./block-time-sheet";
import { DateNav } from "./date-nav";
import { WeekGrid } from "./week-grid";

export function WeekScreen() {
  const searchParams = useSearchParams();
  const diary = useDiary();
  const now = useNow();

  const today = getDay(now);
  const requestedDay = searchParams.get("day");
  const day = isDay(requestedDay) ? requestedDay : today;
  const monday = getMonday(day);
  const sunday = addDays(monday, 6);

  const visits = getVisits(diary, monday, 7);
  const timeOff = diary.timeOff.filter((block) => {
    const blockedDay = getDay(block.startsAt);
    return blockedDay >= monday && blockedDay <= sunday;
  });
  const clashes = visits.filter((visit) => isInBlockedTime(visit, timeOff));

  return (
    <div className="flex flex-col gap-5">
      <DateNav
        period="week"
        title={describeWeek(monday, sunday)}
        distance={describeWeekDistance(monday, getMonday(today))}
        previousHref={getWeekHref(addDays(monday, -7))}
        nextHref={getWeekHref(addDays(monday, 7))}
        todayHref={getWeekHref(today)}
        day={day}
        getHref={getWeekHref}
      />
      <div className="flex flex-wrap gap-2">
        <AddBookingSheet day={day} />
        <BlockTimeSheet day={day} />
      </div>

      {clashes.length > 0 ? <ClashWarning clashes={clashes} /> : null}

      <WeekGrid
        monday={monday}
        visits={visits}
        workingHours={diary.workingHours}
        timeOff={timeOff}
        now={now}
      />

      {timeOff.length > 0 ? (
        <section aria-labelledby="blocked-time">
          <h2 id="blocked-time" className="type-subheading mb-2">
            Blocked time this week
          </h2>
          <ul>
            {timeOff.map((block) => (
              <BlockedTimeRow key={block.id} block={block} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** Whether a patient is still expected during time that is now blocked. */
function isInBlockedTime(visit: Visit, timeOff: TimeOff[]): boolean {
  const { status, startsAt, endsAt } = visit.appointment;
  if (status !== "booked" && status !== "arrived") return false;

  return timeOff.some(
    (block) => block.startsAt < endsAt && block.endsAt > startsAt,
  );
}

function ClashWarning({ clashes }: { clashes: Visit[] }) {
  const bookings =
    clashes.length === 1 ? "1 booking is" : `${clashes.length} bookings are`;
  const firstDay = getDay(clashes[0].appointment.startsAt);

  return (
    <Alert variant="warning">
      <AlertTitle>{bookings} inside time you blocked</AlertTitle>
      <AlertDescription>
        Blocking time does not cancel bookings.{" "}
        <Link href={getDayHref(firstDay)}>Open {formatLongDay(firstDay)}</Link>{" "}
        to cancel or keep them.
      </AlertDescription>
    </Alert>
  );
}

function BlockedTimeRow({ block }: { block: TimeOff }) {
  return (
    <li className="flex items-center justify-between gap-4 border-t py-2">
      <span>
        <span className="font-semibold">
          {formatLongDay(getDay(block.startsAt))}
        </span>
        , {getTimeOfDay(block.startsAt)} to {getTimeOfDay(block.endsAt)}
        {block.reason ? `. ${block.reason}` : null}
      </span>
      <Button size="sm" variant="ghost" onClick={() => unblockTime(block.id)}>
        Unblock
      </Button>
    </li>
  );
}

/** Such as "28 December to 3 January 2027". */
function describeWeek(monday: string, sunday: string): string {
  const end = formatDay(sunday, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const isSameMonth = monday.slice(0, 7) === sunday.slice(0, 7);
  if (isSameMonth) {
    return `${formatDay(monday, { day: "numeric" })} to ${end}`;
  }
  return `${formatDay(monday, { day: "numeric", month: "long" })} to ${end}`;
}

function describeWeekDistance(monday: string, currentMonday: string): string {
  const weeksAway = getDaysBetween(currentMonday, monday) / 7;

  if (weeksAway === 0) return "This week";
  if (weeksAway === 1) return "Next week";
  if (weeksAway === -1) return "Last week";
  if (weeksAway > 1) return `In ${weeksAway} weeks`;
  return `${-weeksAway} weeks ago`;
}
