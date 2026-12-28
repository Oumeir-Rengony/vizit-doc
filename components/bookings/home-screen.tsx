"use client";

import { AddPatientSheet } from "@/components/patients/add-patient-sheet";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useNow } from "@/lib/diary/clock";
import { useDiary } from "@/lib/diary/store";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { AppointmentStatus } from "@/lib/diary/types";
import { getVisits, type Visit } from "@/lib/diary/visits";

import { AddBookingSheet } from "./add-booking-sheet";
import { VisitList } from "./visit-list";

/** Today's patients, with a line that shows where the day has got to. */
export function HomeScreen() {
  const diary = useDiary();
  const now = useNow();
  const today = getDay(now);

  const visits = getVisits(diary, today, 1);
  const startedVisits = visits.filter(
    (visit) => visit.appointment.startsAt <= now,
  );
  const laterVisits = visits.filter((visit) => visit.appointment.startsAt > now);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-title">{formatLongDay(today)}</h1>
          <p className="mt-2 text-muted-foreground">{summariseDay(visits)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddBookingSheet day={today} />
          <AddPatientSheet />
        </div>
      </header>

      {visits.length === 0 ? (
        <Empty className="bg-card">
          <EmptyHeader>
            <EmptyTitle>No bookings today</EmptyTitle>
            <EmptyDescription>
              Add a booking and it will show up here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div>
          <VisitList label="Earlier today" visits={startedVisits} now={now} />
          <NowLine now={now} />
          <VisitList label="Later today" visits={laterVisits} now={now} />
        </div>
      )}
    </div>
  );
}

function NowLine({ now }: { now: number }) {
  return (
    <p className="flex items-center gap-3 py-2">
      <span className="rounded-md bg-waiting px-2 py-0.5 text-sm font-semibold text-waiting-foreground">
        Now, {getTimeOfDay(now)}
      </span>
      <span aria-hidden className="h-0.5 flex-1 bg-waiting" />
    </p>
  );
}

function summariseDay(visits: Visit[]): string {
  function countStatus(status: AppointmentStatus): number {
    return visits.filter((visit) => visit.appointment.status === status).length;
  }

  const parts = [
    `${countStatus("arrived")} waiting`,
    `${countStatus("booked")} left to see`,
    `${countStatus("completed")} finished`,
  ];
  const noShowCount = countStatus("no_show");
  if (noShowCount > 0) {
    parts.push(`${noShowCount} no-show`);
  }
  return `${parts.join(", ")}.`;
}
