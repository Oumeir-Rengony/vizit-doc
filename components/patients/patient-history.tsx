import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { getVisitTiming, type VisitTiming } from "@/lib/diary/status";
import type { Appointment, Consultation } from "@/lib/diary/types";
import type { Visit } from "@/lib/diary/visits";

import { HistoryEntry } from "./history-entry";

type PatientHistoryProps = {
  patientId: number;
  visits: Visit[];
  consultationsWithoutBooking: Consultation[];
  /** The visit whose consultation is open for editing when the page opens. */
  openAppointmentId: number | null;
  /** False when there is only one location, so its name says nothing. */
  showsLocations: boolean;
  now: number;
};

type Entry = {
  key: string;
  title: string;
  /** Null when it is not known, or not needed. */
  locationName: string | null;
  seenAt: number;
  timing: VisitTiming;
  appointment: Appointment | null;
  consultation: Consultation | null;
};

/** Visits, and consultations without a booking, in one list, newest first. */
export function PatientHistory({
  patientId,
  visits,
  consultationsWithoutBooking,
  openAppointmentId,
  showsLocations,
  now,
}: PatientHistoryProps) {
  const entries: Entry[] = [];
  for (const { appointment, visitType, location, consultation } of visits) {
    entries.push({
      key: `visit-${appointment.id}`,
      title: visitType ? visitType.name : "Consultation",
      locationName: showsLocations ? location.name : null,
      seenAt: appointment.startsAt,
      timing: getVisitTiming(appointment.startsAt, now),
      appointment,
      consultation,
    });
  }
  for (const consultation of consultationsWithoutBooking) {
    entries.push({
      key: `consultation-${consultation.id}`,
      title: "Consultation without a booking",
      locationName: null,
      seenAt: consultation.createdAt,
      timing: getVisitTiming(consultation.createdAt, now),
      appointment: null,
      consultation,
    });
  }

  if (entries.length === 0) {
    return (
      <Empty className="bg-card">
        <EmptyHeader>
          <EmptyTitle>Nothing here yet</EmptyTitle>
          <EmptyDescription>
            Visits and consultations will appear here, newest first.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const newestFirst = entries.toSorted(
    (first, second) => second.seenAt - first.seenAt,
  );
  return (
    <ul>
      {newestFirst.map((entry) => {
        const isOpen =
          entry.appointment !== null &&
          entry.appointment.id === openAppointmentId;

        return (
          <HistoryEntry
            key={entry.key}
            patientId={patientId}
            title={entry.title}
            locationName={entry.locationName}
            seenAt={entry.seenAt}
            timing={entry.timing}
            appointment={entry.appointment}
            consultation={entry.consultation}
            isOpenAtFirst={isOpen}
          />
        );
      })}
    </ul>
  );
}
