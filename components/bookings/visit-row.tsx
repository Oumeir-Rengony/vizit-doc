import { MapPinIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  canWriteDetails,
  getCurrentStatus,
  type VisitTiming,
} from "@/lib/diary/status";
import { getTimeOfDay } from "@/lib/diary/time";
import type { Appointment, Patient } from "@/lib/diary/types";
import { getPatientHref, getVisitHref } from "@/lib/hrefs";
import { cn } from "@/lib/utils";

import { AllergyBadge } from "./allergy-badge";
import { PhoneLink } from "./phone-link";
import { StatusBadge } from "./status-badge";
import { VisitActions } from "./visit-actions";

const SOURCE_LABELS = { phone: "Phone", walk_in: "Walk-in" };

type VisitRowProps = {
  appointment: Appointment;
  patient: Patient;
  /** Null when the booking has none. */
  visitTypeName: string | null;
  /** Null when there is only one location. */
  clinicName: string | null;
  hasConsultation: boolean;
  timing: VisitTiming;
};

export function VisitRow({
  appointment,
  patient,
  visitTypeName,
  clinicName,
  hasConsultation,
  timing,
}: VisitRowProps) {
  const status = getCurrentStatus(appointment.status, timing);
  const isWaiting = status === "arrived";
  const isOver = status === "completed" || status === "no_show";
  const canWrite = canWriteDetails(status, timing);
  const writeLabel = hasConsultation ? "Edit consultation" : "Add consultation";

  return (
    <li
      className={cn(
        "grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-t px-3 py-3 md:grid-cols-[4rem_minmax(0,1fr)_auto]",
        isWaiting && "rounded-lg border-transparent bg-waiting",
      )}
    >
      <time
        className={cn(
          "type-time self-start",
          isOver && "text-muted-foreground",
        )}
      >
        {getTimeOfDay(appointment.startsAt)}
        <span className="block text-sm font-normal whitespace-nowrap">
          to {getTimeOfDay(appointment.endsAt)}
        </span>
      </time>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={getPatientHref(patient.id)}
            className="font-semibold underline underline-offset-4 hover:decoration-2"
          >
            {patient.name}
          </Link>
          <StatusBadge status={status} timing={timing} />
          <AllergyBadge allergies={patient.allergies} />
        </div>
        {clinicName ? (
          <p className="flex items-center gap-1 text-sm font-semibold">
            <MapPinIcon aria-hidden className="size-4 shrink-0" />
            {clinicName}
          </p>
        ) : null}
        <p
          className={cn(
            "text-sm",
            isWaiting ? "text-waiting-foreground" : "text-muted-foreground",
          )}
        >
          {visitTypeName ? `${visitTypeName}. ` : null}
          {SOURCE_LABELS[appointment.source]}.{" "}
          <PhoneLink phone={patient.phone} />
        </p>
      </div>
      <div className="col-start-2 flex flex-wrap items-center gap-2 md:col-start-3 md:justify-end">
        {canWrite || hasConsultation ? (
          <Link
            href={getVisitHref(patient.id, appointment.id)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {canWrite ? writeLabel : "View consultation"}
          </Link>
        ) : null}
        <VisitActions
          appointment={appointment}
          patientName={patient.name}
          status={status}
          timing={timing}
        />
      </div>
    </li>
  );
}
