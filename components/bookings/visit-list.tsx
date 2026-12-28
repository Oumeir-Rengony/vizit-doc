import { getVisitTiming } from "@/lib/diary/status";
import type { Visit } from "@/lib/diary/visits";

import { VisitRow } from "./visit-row";

type VisitListProps = {
  label: string;
  visits: Visit[];
  now: number;
};

export function VisitList({ label, visits, now }: VisitListProps) {
  const clinicIds = new Set(visits.map((visit) => visit.clinic.id));
  const hasSeveralClinics = clinicIds.size > 1;

  return (
    <ul aria-label={label} className="flex flex-col">
      {visits.map((visit) => (
        <VisitRow
          key={visit.appointment.id}
          appointment={visit.appointment}
          patient={visit.patient}
          visitTypeName={visit.visitType.name}
          clinicName={hasSeveralClinics ? visit.clinic.name : null}
          hasConsultation={visit.consultation !== null}
          timing={getVisitTiming(visit.appointment.startsAt, now)}
        />
      ))}
    </ul>
  );
}
