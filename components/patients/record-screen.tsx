"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { PhoneLink } from "@/components/bookings/phone-link";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useNow } from "@/lib/diary/clock";
import { useDiary } from "@/lib/diary/store";
import {
  formatAge,
  formatLongDay,
  getDay,
  getTimeOfDay,
} from "@/lib/diary/time";
import { getPatientVisits, type Visit } from "@/lib/diary/visits";
import { cn } from "@/lib/utils";

import { AddConsultationSheet } from "./add-consultation-sheet";
import { DeleteConsultationDialog } from "./delete-consultation-dialog";
import { EditContactSheet } from "./edit-contact-sheet";
import { PatientHistory } from "./patient-history";
import { PatientSummary } from "./patient-summary";

export function RecordScreen() {
  const searchParams = useSearchParams();
  const diary = useDiary();
  const now = useNow();

  const patientId = Number(searchParams.get("id"));
  const patient = diary.patients.find(
    (candidate) => candidate.id === patientId,
  );
  if (!patient) return <PatientNotFound />;

  const openVisit = searchParams.get("visit");
  const openAppointmentId = openVisit === null ? null : Number(openVisit);

  const upcomingVisits: Visit[] = [];
  const pastVisits: Visit[] = [];
  for (const visit of getPatientVisits(diary, patient.id)) {
    const { status, startsAt } = visit.appointment;
    if (status === "booked" && startsAt > now) {
      upcomingVisits.push(visit);
    } else {
      pastVisits.push(visit);
    }
  }
  const consultationsWithoutBooking = diary.consultations.filter(
    (consultation) =>
      consultation.patientId === patient.id &&
      consultation.appointmentId === null,
  );

  const showsLocations = diary.locations.length > 1;
  const today = getDay(now);
  const age = patient.dateOfBirth
    ? formatAge(patient.dateOfBirth, today)
    : "No date of birth";

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-title">{patient.name}</h1>
          <p className="mt-2 flex flex-wrap gap-x-4">
            <span>{age}</span>
            <PhoneLink phone={patient.phone} />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddConsultationSheet patientId={patient.id} />
          <EditContactSheet patient={patient} today={today} />
        </div>
      </header>

      <PatientSummary patient={patient} />

      {upcomingVisits.length > 0 ? (
        <section aria-labelledby="coming-up">
          <h2 id="coming-up" className="type-heading mb-3">
            Coming up
          </h2>
          <ul className="flex flex-wrap gap-x-10 gap-y-3">
            {upcomingVisits.map(({ appointment, visitType, location }) => (
              <li key={appointment.id}>
                <span className="block font-semibold">
                  {formatLongDay(getDay(appointment.startsAt))},{" "}
                  {getTimeOfDay(appointment.startsAt)} to{" "}
                  {getTimeOfDay(appointment.endsAt)}
                </span>
                {visitType ? visitType.name : "Consultation"}
                {showsLocations ? ` at ${location.name}` : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="history">
        <h2 id="history" className="type-heading mb-3">
          History
        </h2>
        <PatientHistory
          // Another patient's entries must not keep their open forms.
          key={patient.id}
          patientId={patient.id}
          visits={pastVisits}
          consultationsWithoutBooking={consultationsWithoutBooking}
          openAppointmentId={openAppointmentId}
          showsLocations={showsLocations}
          now={now}
        />
      </section>

      <DeleteConsultationDialog />
    </div>
  );
}

function PatientNotFound() {
  return (
    <Empty className="bg-card">
      <EmptyHeader>
        <EmptyTitle>
          <h1>There is no patient at this address</h1>
        </EmptyTitle>
        <EmptyDescription>
          Patients you add in this demo are gone after you reload the page.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/patients" className={cn(buttonVariants())}>
          See all patients
        </Link>
      </EmptyContent>
    </Empty>
  );
}
