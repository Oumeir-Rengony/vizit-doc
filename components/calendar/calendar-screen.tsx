"use client";

import { useSearchParams } from "next/navigation";

import { AddBookingSheet } from "@/components/bookings/add-booking-sheet";
import { CancelBookingDialog } from "@/components/bookings/cancel-booking-dialog";
import { EditBookingSheet } from "@/components/bookings/edit-booking-sheet";
import { useNow } from "@/lib/diary/clock";
import { getSessions } from "@/lib/diary/schedule";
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
import { getVisits } from "@/lib/diary/visits";
import { getCalendarHref } from "@/lib/hrefs";
import { useMediaQuery } from "@/lib/use-media-query";

import { BlockedTimeActions } from "./blocked-time-actions";
import { BlockTimeSheet } from "./block-time-sheet";
import { CalendarGrid } from "./calendar-grid";
import { DateNav } from "./date-nav";
import { EditBlockedTimeSheet } from "./edit-blocked-time-sheet";
import { findSelectedLocation, LocationFilter } from "./location-filter";
import { TodaySummary } from "./today-summary";

const DAY_NUMBERS = [0, 1, 2, 3, 4, 5, 6];

/**
 * The first page, and the one place to see and change bookings. A phone has no
 * room for a week, so it shows one day at a time.
 */
export function CalendarScreen() {
  const searchParams = useSearchParams();
  const diary = useDiary();
  const now = useNow();

  const today = getDay(now);
  const requestedDay = searchParams.get("day");
  const day = isDay(requestedDay) ? requestedDay : today;
  const isPhone = useMediaQuery("(width < 48rem)");
  const monday = getMonday(day);
  const days = isPhone
    ? [day]
    : DAY_NUMBERS.map((dayNumber) => addDays(monday, dayNumber));
  const firstDay = days[0];
  const lastDay = days[days.length - 1];

  const selectedLocation = findSelectedLocation(
    diary.locations,
    searchParams.get("location"),
  );
  const selectedLocationId = selectedLocation ? selectedLocation.id : null;
  const showsLocations = diary.locations.length > 1;
  const sessionsByDay = days.map((shownDay) => getSessions(diary, shownDay));

  const visits = getVisits(diary, firstDay, days.length);
  const timeOff = diary.timeOff
    .filter((block) => {
      const blockedDay = getDay(block.startsAt);
      return blockedDay >= firstDay && blockedDay <= lastDay;
    })
    .toSorted((first, second) => first.startsAt - second.startsAt);

  function getHref(otherDay: string): string {
    return getCalendarHref(otherDay, selectedLocationId);
  }

  return (
    <div className="flex flex-col gap-5">
      <DateNav
        period={isPhone ? "day" : "week"}
        title={isPhone ? formatLongDay(day) : describeWeek(firstDay, lastDay)}
        distance={
          isPhone
            ? describeDayDistance(getDaysBetween(today, day))
            : describeWeekDistance(monday, getMonday(today))
        }
        previousHref={getHref(addDays(firstDay, -days.length))}
        nextHref={getHref(addDays(firstDay, days.length))}
        todayHref={getHref(today)}
        day={day}
        getHref={getHref}
      />
      {days.includes(today) ? (
        <TodaySummary
          visits={getVisits(diary, today, 1)}
          sessions={getSessions(diary, today)}
          showsLocations={showsLocations}
          now={now}
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        <AddBookingSheet day={day} locationId={selectedLocationId} />
        <BlockTimeSheet day={day} />
        <LocationFilter
          locations={diary.locations}
          selectedLocationId={selectedLocationId}
          day={day}
          getHref={getCalendarHref}
        />
      </div>

      <CalendarGrid
        days={days}
        visits={visits}
        sessionsByDay={sessionsByDay}
        selectedLocationId={selectedLocationId}
        showsLocations={showsLocations}
        timeOff={timeOff}
        now={now}
      />

      {timeOff.length > 0 ? (
        <section aria-labelledby="blocked-time">
          <h2 id="blocked-time" className="type-subheading mb-2">
            {isPhone ? "Blocked time on this day" : "Blocked time this week"}
          </h2>
          <ul>
            {timeOff.map((block) => (
              <BlockedTimeRow key={block.id} block={block} today={today} />
            ))}
          </ul>
        </section>
      ) : null}
      <EditBookingSheet />
      <CancelBookingDialog />
      <EditBlockedTimeSheet />
    </div>
  );
}

type BlockedTimeRowProps = { block: TimeOff; today: string };

function BlockedTimeRow({ block, today }: BlockedTimeRowProps) {
  return (
    <li className="flex items-center justify-between gap-4 border-t py-2">
      <span>
        <span className="font-semibold">
          {formatLongDay(getDay(block.startsAt))}
        </span>
        , {getTimeOfDay(block.startsAt)} to {getTimeOfDay(block.endsAt)}
        {block.reason ? `. ${block.reason}` : null}
      </span>
      <BlockedTimeActions block={block} today={today} />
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

function describeDayDistance(daysAway: number): string {
  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  if (daysAway === -1) return "Yesterday";
  if (daysAway > 1) return `In ${daysAway} days`;
  return `${-daysAway} days ago`;
}

function describeWeekDistance(monday: string, currentMonday: string): string {
  const weeksAway = getDaysBetween(currentMonday, monday) / 7;

  if (weeksAway === 0) return "This week";
  if (weeksAway === 1) return "Next week";
  if (weeksAway === -1) return "Last week";
  if (weeksAway > 1) return `In ${weeksAway} weeks`;
  return `${-weeksAway} weeks ago`;
}
