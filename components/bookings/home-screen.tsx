"use client";

import { AddPatientSheet } from "@/components/patients/add-patient-sheet";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useNow } from "@/lib/diary/clock";
import { findSessionAt, getSessions, type Session } from "@/lib/diary/schedule";
import { useDiary } from "@/lib/diary/store";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { AppointmentStatus, Clinic } from "@/lib/diary/types";
import { getVisits, type Visit } from "@/lib/diary/visits";

import { AddBookingSheet } from "./add-booking-sheet";
import { CancelBookingDialog } from "./cancel-booking-dialog";
import { EditBookingSheet } from "./edit-booking-sheet";
import { VisitList } from "./visit-list";

/** Today's patients, with a line that shows where the day has got to. */
export function HomeScreen() {
  const diary = useDiary();
  const now = useNow();
  const today = getDay(now);

  const showsLocations = diary.clinics.length > 1;
  const sessions = getSessions(diary, today);
  const visits = getVisits(diary, today, 1);
  const startedVisits = visits.filter(
    (visit) => visit.appointment.startsAt <= now,
  );
  const laterVisits = visits.filter(
    (visit) => visit.appointment.startsAt > now,
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-title">{formatLongDay(today)}</h1>
          {showsLocations ? (
            <p className="mt-2 font-semibold">
              {describeWhereabouts(visits, sessions, now)}
            </p>
          ) : null}
          <p className="mt-2 text-muted-foreground">{summariseDay(visits)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddBookingSheet day={today} clinicId={null} />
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
          <VisitList
            label="Earlier today"
            visits={startedVisits}
            selectedClinicId={null}
            showsLocations={showsLocations}
            now={now}
          />
          <NowLine now={now} />
          <VisitList
            label="Later today"
            visits={laterVisits}
            selectedClinicId={null}
            showsLocations={showsLocations}
            now={now}
          />
        </div>
      )}
      <EditBookingSheet />
      <CancelBookingDialog />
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
  let currentClinic: Clinic | null = null;
  if (isInVisit || session) {
    currentClinic = lastVisit?.clinic ?? session?.clinic ?? null;
  }

  const moves: string[] = [];
  const seenClinicIds = new Set(
    visits
      .filter((visit) => visit.appointment.startsAt <= now)
      .map((visit) => visit.clinic.id),
  );
  let clinicId = currentClinic ? currentClinic.id : null;
  for (const { appointment, clinic } of visits) {
    const isStillToCome =
      appointment.startsAt > now && appointment.status !== "no_show";
    if (!isStillToCome || clinic.id === clinicId) continue;

    const name = seenClinicIds.has(clinic.id)
      ? `back to ${clinic.name}`
      : clinic.name;
    moves.push(`${name} at ${getTimeOfDay(appointment.startsAt)}`);
    seenClinicIds.add(clinic.id);
    clinicId = clinic.id;
  }

  const nextMoves = moves.slice(0, 2).join(", then ");
  if (currentClinic) {
    const current = `At ${currentClinic.name} now`;
    return nextMoves ? `${current}. Next: ${nextMoves}.` : `${current}.`;
  }
  return nextMoves ? `Next: ${nextMoves}.` : "No more consultations today.";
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
