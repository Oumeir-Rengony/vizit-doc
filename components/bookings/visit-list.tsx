import { getVisitTiming } from "@/lib/diary/status";
import { getTimeOfDay } from "@/lib/diary/time";
import type { Visit } from "@/lib/diary/visits";

import { VisitRow } from "./visit-row";

type VisitListProps = {
  label: string;
  visits: Visit[];
  /** Null when every location is shown. */
  selectedClinicId: number | null;
  /** False when there is only one location, so its name says nothing. */
  showsLocations: boolean;
  now: number;
};

/** Visits in the order of the day, each one with its own location. */
export function VisitList({
  label,
  visits,
  selectedClinicId,
  showsLocations,
  now,
}: VisitListProps) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {visits.map((visit) => {
        const { appointment, clinic } = visit;
        const isShown =
          selectedClinicId === null || selectedClinicId === clinic.id;

        return isShown ? (
          <VisitRow
            key={appointment.id}
            appointment={appointment}
            patient={visit.patient}
            visitTypeName={visit.visitType ? visit.visitType.name : null}
            clinicName={showsLocations ? clinic.name : null}
            hasConsultation={visit.consultation !== null}
            timing={getVisitTiming(appointment.startsAt, now)}
          />
        ) : (
          <BusyRow
            key={appointment.id}
            startsAt={appointment.startsAt}
            endsAt={appointment.endsAt}
            clinicName={clinic.name}
          />
        );
      })}
    </ul>
  );
}

type BusyRowProps = { startsAt: number; endsAt: number; clinicName: string };

/** A booking at another location, so that its time does not look free. */
function BusyRow({ startsAt, endsAt, clinicName }: BusyRowProps) {
  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 border-t bg-elsewhere px-3 py-2 text-elsewhere-foreground">
      <time className="type-time">{getTimeOfDay(startsAt)}</time>
      <span>
        Busy at {clinicName} until {getTimeOfDay(endsAt)}
      </span>
    </li>
  );
}
