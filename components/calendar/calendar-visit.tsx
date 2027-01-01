"use client";

import Link from "next/link";

import { AllergyBadge } from "@/components/bookings/allergy-badge";
import { PhoneLink } from "@/components/bookings/phone-link";
import { StatusBadge } from "@/components/bookings/status-badge";
import { VisitActions } from "@/components/bookings/visit-actions";
import { buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { describeAllergies } from "@/lib/diary/patients";
import { getCurrentStatus, type VisitTiming } from "@/lib/diary/status";
import {
  formatAge,
  formatLongDay,
  getDay,
  getTimeOfDay,
} from "@/lib/diary/time";
import type {
  Appointment,
  Clinic,
  Consultation,
  Patient,
} from "@/lib/diary/types";
import { getVisitHref } from "@/lib/hrefs";
import { cn } from "@/lib/utils";

import { getPositionOfTimes } from "./calendar-scale";
import { VisitLocation } from "./visit-location";

const STATUS_CLASSES = {
  booked: "bg-primary text-primary-foreground",
  arrived: "bg-waiting text-waiting-foreground",
  completed: "bg-finished text-finished-foreground",
  no_show: "bg-missed text-missed-foreground",
  cancelled: "",
};

type CalendarVisitProps = {
  appointment: Appointment;
  patient: Patient;
  visitTypeName: string;
  clinic: Clinic;
  /** False when there is only one location. */
  showsLocation: boolean;
  consultation: Consultation | null;
  timing: VisitTiming;
  today: string;
};

/** A booking in the week. Pressing it opens the details beside it. */
export function CalendarVisit({
  appointment,
  patient,
  visitTypeName,
  clinic,
  showsLocation,
  consultation,
  timing,
  today,
}: CalendarVisitProps) {
  const { startsAt, endsAt } = appointment;
  const status = getCurrentStatus(appointment.status, timing);
  const start = getTimeOfDay(startsAt);
  const end = getTimeOfDay(endsAt);
  const age = patient.dateOfBirth
    ? `, ${formatAge(patient.dateOfBirth, today).toLowerCase()}`
    : "";
  const isStillToCome = timing === "later_today" || timing === "later_day";
  const canChangeLocation = status === "booked" && isStillToCome;
  const isUnwritten = status === "completed" && consultation === null;

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "absolute inset-x-1 cursor-pointer rounded-sm border-b border-card bg-clip-padding text-left text-xs leading-[1.125rem] outline-none hover:underline focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring data-popup-open:z-10 data-popup-open:ring-3 data-popup-open:ring-foreground",
          STATUS_CLASSES[status],
        )}
        style={getPositionOfTimes(startsAt, endsAt)}
      >
        <span className="absolute inset-x-1 top-0 flex items-start gap-1">
          <span className="min-w-0 flex-1 truncate">
            {start} {patient.name}
          </span>
          {showsLocation ? (
            <>
              <span className="sr-only"> at {clinic.name}</span>
              <span aria-hidden className="shrink-0 font-semibold">
                {clinic.shortName}
              </span>
            </>
          ) : null}
        </span>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        sideOffset={8}
        className="max-h-(--available-height) w-96 max-w-[calc(100vw-1rem)] gap-4 overflow-y-auto p-4 text-base"
      >
        <div className="flex flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">
              {formatLongDay(getDay(startsAt))}, {start} to {end}
            </span>
            <StatusBadge status={status} timing={timing} />
          </div>
          <PopoverTitle className="type-heading">{patient.name}</PopoverTitle>
          <PopoverDescription>
            {visitTypeName}
            {age}
          </PopoverDescription>
          <AllergyBadge allergies={patient.allergies} />
        </div>

        <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3 gap-y-2 wrap-anywhere whitespace-pre-line [&_dt]:text-muted-foreground">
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
          <dt className={cn(canChangeLocation && "self-center")}>Location</dt>
          <dd>
            <VisitLocation
              appointmentId={appointment.id}
              clinic={clinic}
              canChange={canChangeLocation}
            />
          </dd>
          {consultation ? (
            <>
              <dt>Issue</dt>
              <dd>{consultation.issue || "Not recorded"}</dd>
              <dt>Diagnosis</dt>
              <dd>{consultation.diagnosis || "Not recorded"}</dd>
              <dt>Medication given</dt>
              <dd>{consultation.medication || "None"}</dd>
            </>
          ) : null}
        </dl>
        {isUnwritten ? (
          <p className="text-muted-foreground">No consultation written yet.</p>
        ) : null}

        <div className="flex flex-wrap gap-2 border-t pt-4">
          <VisitActions
            appointmentId={appointment.id}
            patientName={patient.name}
            status={status}
            timing={timing}
          />
          <Link
            href={getVisitHref(patient.id, appointment.id)}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Open patient record
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
