"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { AddBookingSheet } from "@/components/bookings/add-booking-sheet";
import { VisitList } from "@/components/bookings/visit-list";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useNow } from "@/lib/diary/clock";
import { useDiary } from "@/lib/diary/store";
import {
  addDays,
  formatDay,
  formatLongDay,
  getDay,
  getDaysBetween,
  isDay,
} from "@/lib/diary/time";
import { getVisits } from "@/lib/diary/visits";
import { getDayHref, getWeekHref } from "@/lib/hrefs";
import { cn } from "@/lib/utils";

import { DateNav } from "./date-nav";

export function DayScreen() {
  const searchParams = useSearchParams();
  const diary = useDiary();
  const now = useNow();

  const today = getDay(now);
  const requestedDay = searchParams.get("day");
  const day = isDay(requestedDay) ? requestedDay : today;
  const visits = getVisits(diary, day, 1);
  const year = formatDay(day, { year: "numeric" });

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={getWeekHref(day)}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "-ml-3 self-start",
        )}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        Back to the week
      </Link>
      <DateNav
        period="day"
        title={`${formatLongDay(day)} ${year}`}
        distance={describeDayDistance(getDaysBetween(today, day))}
        previousHref={getDayHref(addDays(day, -1))}
        nextHref={getDayHref(addDays(day, 1))}
        todayHref={getDayHref(today)}
        day={day}
        getHref={getDayHref}
      />
      <div className="flex flex-wrap items-center gap-4">
        <AddBookingSheet day={day} />
        <p className="text-muted-foreground">{visits.length} booked.</p>
      </div>

      {visits.length === 0 ? (
        <Empty className="bg-card">
          <EmptyHeader>
            <EmptyTitle>No bookings on this day</EmptyTitle>
            <EmptyDescription>
              Add a booking and it will show up here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <VisitList label="Bookings on this day" visits={visits} now={now} />
      )}
    </div>
  );
}

function describeDayDistance(daysAway: number): string {
  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  if (daysAway === -1) return "Yesterday";
  if (daysAway > 1) return `In ${daysAway} days`;
  return `${-daysAway} days ago`;
}
