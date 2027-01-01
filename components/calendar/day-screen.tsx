"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { AddBookingSheet } from "@/components/bookings/add-booking-sheet";
import { CancelBookingDialog } from "@/components/bookings/cancel-booking-dialog";
import { EditBookingSheet } from "@/components/bookings/edit-booking-sheet";
import { VisitList } from "@/components/bookings/visit-list";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useNow } from "@/lib/diary/clock";
import {
  describeBreaks,
  describeSessions,
  getSessions,
} from "@/lib/diary/schedule";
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
import { findSelectedClinic, LocationFilter } from "./location-filter";

export function DayScreen() {
  const searchParams = useSearchParams();
  const diary = useDiary();
  const now = useNow();

  const today = getDay(now);
  const requestedDay = searchParams.get("day");
  const day = isDay(requestedDay) ? requestedDay : today;
  const visits = getVisits(diary, day, 1);
  const year = formatDay(day, { year: "numeric" });

  const selectedClinic = findSelectedClinic(
    diary.clinics,
    searchParams.get("location"),
  );
  const selectedClinicId = selectedClinic ? selectedClinic.id : null;
  const sessions = getSessions(diary, day);
  const breaks = describeBreaks(sessions.flatMap((session) => session.breaks));

  let bookingCount = `${visits.length} booked.`;
  if (selectedClinic) {
    const countHere = visits.filter(
      (visit) => visit.clinic.id === selectedClinic.id,
    ).length;
    const countElsewhere = visits.length - countHere;
    bookingCount = `${countHere} booked at ${selectedClinic.name}, ${countElsewhere} elsewhere.`;
  }

  function getHref(otherDay: string): string {
    return getDayHref(otherDay, selectedClinicId);
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={getWeekHref(day, selectedClinicId)}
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
        previousHref={getHref(addDays(day, -1))}
        nextHref={getHref(addDays(day, 1))}
        todayHref={getHref(today)}
        day={day}
        getHref={getHref}
      />
      <p>
        {sessions.length > 0
          ? `Working ${describeSessions(sessions)}.`
          : "Not working on this date."}
        {breaks ? ` ${breaks}.` : null}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <AddBookingSheet day={day} clinicId={selectedClinicId} />
        <p className="text-muted-foreground">{bookingCount}</p>
        <LocationFilter
          clinics={diary.clinics}
          selectedClinicId={selectedClinicId}
          day={day}
          getHref={getDayHref}
        />
      </div>

      {visits.length === 0 ? (
        <Empty className="bg-card">
          <EmptyHeader>
            <EmptyTitle>No bookings on this day</EmptyTitle>
            {day >= today ? (
              <EmptyDescription>
                Add a booking and it will show up here.
              </EmptyDescription>
            ) : null}
          </EmptyHeader>
        </Empty>
      ) : (
        <VisitList
          label="Bookings on this day"
          visits={visits}
          selectedClinicId={selectedClinicId}
          showsLocations={diary.clinics.length > 1}
          now={now}
        />
      )}
      <EditBookingSheet />
      <CancelBookingDialog />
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
