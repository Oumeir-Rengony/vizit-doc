"use client";

import Link from "next/link";

import { DemoNotice } from "@/components/app/demo-notice";
import {
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from "@/components/ui/popover";
import { formatFee } from "@/lib/diary/fee";
import {
  canEditBooking,
  canWriteDetails,
  getCurrentStatus,
  type VisitTiming,
} from "@/lib/diary/status";
import {
  formatAge,
  formatLongDay,
  getDay,
  getTimeOfDay,
} from "@/lib/diary/time";
import type {
  Appointment,
  Consultation,
  Location,
  Patient,
} from "@/lib/diary/types";
import { getVisitHref } from "@/lib/hrefs";
import { useMediaQuery } from "@/lib/use-media-query";

import { AllergyBadge } from "./allergy-badge";
import { EditBookingButton } from "./edit-booking-button";
import { StatusBadge } from "./status-badge";
import { VisitFacts } from "./visit-notes/visit-facts";
import { VisitNotes } from "./visit-notes/visit-notes";
import { VisitQuestion } from "./visit-question";

// A small screen has no room beside a booking, so the details may cover it.
// Without this they can open past the edge and make the page scroll sideways.
const COVER_THE_BOOKING = { side: "shift", align: "shift" } as const;
const OPEN_ON_THE_OTHER_SIDE = { side: "flip" } as const;

type VisitDetailsProps = {
  appointment: Appointment;
  patient: Patient;
  /** Null when the booking has none. */
  visitTypeName: string | null;
  location: Location;
  consultation: Consultation | null;
  timing: VisitTiming;
  today: string;
};

/**
 * The details of a booking, and the one place to change it. Goes
 * inside a `Popover`, after its trigger.
 */
export function VisitDetails({
  appointment,
  patient,
  visitTypeName,
  location,
  consultation,
  timing,
  today,
}: VisitDetailsProps) {
  const isSmallScreen = useMediaQuery("(width < 64rem)");
  const { startsAt, endsAt } = appointment;
  const status = getCurrentStatus(appointment.status, timing);
  const age = patient.dateOfBirth
    ? formatAge(patient.dateOfBirth, today)
    : null;
  const canWrite = canWriteDetails(status, timing);

  return (
    <PopoverContent
      side="right"
      sideOffset={8}
      collisionAvoidance={
        isSmallScreen ? COVER_THE_BOOKING : OPEN_ON_THE_OTHER_SIDE
      }
      className="max-h-(--available-height) w-96 max-w-[calc(100vw-1rem)] gap-4 overflow-y-auto p-4 text-base"
    >
      <div className="flex flex-col items-start gap-2">
        <div className="flex w-full items-center justify-between gap-2">
          <span className="text-sm font-semibold">
            {formatLongDay(getDay(startsAt))}, {getTimeOfDay(startsAt)} to{" "}
            {getTimeOfDay(endsAt)}
          </span>
          {canEditBooking(status, timing) ? (
            <EditBookingButton
              appointment={appointment}
              patientName={patient.name}
              // Lines the word up with the edge of the card.
              className="-my-2 -mr-3"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PopoverTitle className="type-heading wrap-anywhere">
            <Link
              href={getVisitHref(patient.id, appointment.id)}
              className="underline underline-offset-4 hover:decoration-2"
            >
              {patient.name}
            </Link>
          </PopoverTitle>
          <StatusBadge status={status} timing={timing} />
        </div>
        {visitTypeName || age ? (
          <PopoverDescription>
            {visitTypeName}
            {visitTypeName && age ? `, ${age.toLowerCase()}` : age}
          </PopoverDescription>
        ) : null}
        <AllergyBadge allergies={patient.allergies} />
      </div>

      {/* Before the day of the visit there is nothing to write yet. */}
      {timing === "later_day" ? (
        <VisitFacts patient={patient} location={location}>
          {appointment.feeInRupees === null ? null : (
            <>
              <dt>Fee</dt>
              <dd>{formatFee(appointment.feeInRupees)}</dd>
            </>
          )}
        </VisitFacts>
      ) : (
        <>
          <VisitNotes
            appointment={appointment}
            patient={patient}
            location={location}
            consultation={consultation}
            status={status}
            timing={timing}
          />
          {canWrite ? <DemoNotice /> : null}
        </>
      )}

      <div className="border-t pt-4">
        <VisitQuestion
          appointment={appointment}
          patientName={patient.name}
          status={status}
          timing={timing}
        />
      </div>
    </PopoverContent>
  );
}
