import Link from "next/link";

import { AllergyBadge } from "@/components/bookings/allergy-badge";
import { formatAge, formatDate, getDay } from "@/lib/diary/time";
import type { Patient } from "@/lib/diary/types";
import { getPatientHref } from "@/lib/hrefs";

type PatientRowProps = {
  patient: Patient;
  lastSeenAt: number | null;
  nextVisitAt: number | null;
  today: string;
};

/** One patient in the list. Their name opens the full record. */
export function PatientRow({
  patient,
  lastSeenAt,
  nextVisitAt,
  today,
}: PatientRowProps) {
  const age = patient.dateOfBirth
    ? `${formatAge(patient.dateOfBirth, today)}. `
    : "";

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={getPatientHref(patient.id)}
            className="font-semibold underline underline-offset-4 hover:decoration-2"
          >
            {patient.name}
          </Link>
          <AllergyBadge allergies={patient.allergies} />
        </div>
        <p className="mt-0.5 text-sm">
          {age}
          {patient.conditions || patient.phone}
        </p>
      </div>
      <div className="text-sm text-muted-foreground sm:text-right">
        <p>
          {lastSeenAt === null
            ? "Not seen yet"
            : `Last seen ${formatDate(getDay(lastSeenAt))}`}
        </p>
        {nextVisitAt === null ? null : (
          <p>Next visit {formatDate(getDay(nextVisitAt))}</p>
        )}
      </div>
    </li>
  );
}
