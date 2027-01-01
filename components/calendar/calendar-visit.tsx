"use client";

import { VisitDetails } from "@/components/bookings/visit-details";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import {
  getAllowedChanges,
  getCurrentStatus,
  type VisitTiming,
} from "@/lib/diary/status";
import { getTimeOfDay } from "@/lib/diary/time";
import type {
  Appointment,
  Consultation,
  Location,
  Patient,
} from "@/lib/diary/types";
import { cn } from "@/lib/utils";

import { getPositionOfTimes } from "./calendar-scale";

const STATUS_CLASSES = {
  booked: "bg-primary text-primary-foreground",
  arrived: "bg-waiting text-waiting-foreground",
  completed: "bg-finished text-finished-foreground",
  no_show: "bg-missed text-missed-foreground",
  cancelled: "",
};
// Its start time has passed, so somebody has to say whether the patient came.
const NOT_ARRIVED_CLASSES =
  "border border-missed bg-card font-semibold text-missed";

type CalendarVisitProps = {
  appointment: Appointment;
  patient: Patient;
  /** Null when the booking has none. */
  visitTypeName: string | null;
  location: Location;
  /** False when there is only one location. */
  showsLocation: boolean;
  consultation: Consultation | null;
  timing: VisitTiming;
  today: string;
};

/** A booking in the calendar. Pressing it opens the details beside it. */
export function CalendarVisit({
  appointment,
  patient,
  visitTypeName,
  location,
  showsLocation,
  consultation,
  timing,
  today,
}: CalendarVisitProps) {
  const { startsAt, endsAt } = appointment;
  const status = getCurrentStatus(appointment.status, timing);
  const start = getTimeOfDay(startsAt);
  const needsAnswer = getAllowedChanges(status, timing).includes("no_show");

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "absolute inset-x-1 cursor-pointer rounded-sm border-b border-card bg-clip-padding text-left text-sm leading-[1.5rem] md:text-xs md:leading-[1.125rem] outline-none hover:underline focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring data-popup-open:z-10 data-popup-open:ring-3 data-popup-open:ring-foreground",
          needsAnswer ? NOT_ARRIVED_CLASSES : STATUS_CLASSES[status],
        )}
        style={getPositionOfTimes(startsAt, endsAt)}
      >
        <span className="absolute inset-x-1 top-0 flex items-start gap-1">
          <span className="min-w-0 flex-1 truncate">
            {start} {patient.name}
          </span>
          {showsLocation ? (
            <>
              <span className="sr-only"> at {location.name}</span>
              <span aria-hidden className="shrink-0 font-semibold">
                {location.shortName}
              </span>
            </>
          ) : null}
        </span>
      </PopoverTrigger>
      <VisitDetails
        appointment={appointment}
        patient={patient}
        visitTypeName={visitTypeName}
        location={location}
        consultation={consultation}
        timing={timing}
        today={today}
      />
    </Popover>
  );
}
