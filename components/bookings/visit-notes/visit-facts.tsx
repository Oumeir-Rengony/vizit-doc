import type { ReactNode } from "react";

import { PhoneLink } from "@/components/bookings/phone-link";
import { describeAllergies } from "@/lib/diary/patients";
import type { Location, Patient } from "@/lib/diary/types";

type VisitFactsProps = {
  patient: Patient;
  location: Location;
  /** More rows, each with a `dt` and a `dd`. */
  children?: ReactNode;
};

/** What to know about the patient and the booking, with labels on the left. */
export function VisitFacts({ patient, location, children }: VisitFactsProps) {
  return (
    <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3 gap-y-2 wrap-anywhere whitespace-pre-line [&_dt]:text-muted-foreground">
      {/* Known allergies are in the badge beside the name. */}
      {patient.allergies ? null : (
        <>
          <dt>Allergies</dt>
          <dd>{describeAllergies(patient.allergies)}</dd>
        </>
      )}
      <dt>Conditions</dt>
      <dd>{patient.conditions || "None recorded"}</dd>
      {patient.phone ? (
        <>
          <dt>Mobile number</dt>
          <dd>
            <PhoneLink phone={patient.phone} />
          </dd>
        </>
      ) : null}
      <dt>Location</dt>
      <dd>{location.name}</dd>
      {children}
    </dl>
  );
}
