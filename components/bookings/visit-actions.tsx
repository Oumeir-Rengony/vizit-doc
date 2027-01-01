"use client";

import { Button } from "@/components/ui/button";
import { changeStatus } from "@/lib/diary/bookings";
import {
  canEditBooking,
  getAllowedChanges,
  type VisitTiming,
} from "@/lib/diary/status";
import type { Appointment, AppointmentStatus } from "@/lib/diary/types";

import { openCancelBookingDialog } from "./cancel-booking-dialog";
import { EditBookingButton } from "./edit-booking-button";

type VisitActionsProps = {
  appointment: Appointment;
  patientName: string;
  status: AppointmentStatus;
  timing: VisitTiming;
};

/** The buttons of a booking in a list. The week uses `VisitQuestion`. */
export function VisitActions({
  appointment,
  patientName,
  status,
  timing,
}: VisitActionsProps) {
  const changes = getAllowedChanges(status, timing);
  const canFinish = changes.includes("completed");

  if (status !== "booked") {
    return (
      <>
        {canFinish ? (
          <Button
            size="sm"
            onClick={() => changeStatus(appointment.id, "completed")}
          >
            Finish visit
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointment.id, "booked")}
        >
          Undo
        </Button>
      </>
    );
  }

  // On an earlier day nobody is still waiting, so arriving finishes the visit.
  const canWait = changes.includes("arrived");
  const statusAfterArriving = canWait ? "arrived" : "completed";

  return (
    <>
      {canWait || canFinish ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => changeStatus(appointment.id, statusAfterArriving)}
        >
          Mark as arrived
        </Button>
      ) : null}
      {canWait && canFinish ? (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointment.id, "completed")}
        >
          Finish visit
        </Button>
      ) : null}
      {changes.includes("no_show") ? (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointment.id, "no_show")}
        >
          Mark as no-show
        </Button>
      ) : null}
      {canEditBooking(status, timing) ? (
        <EditBookingButton
          appointment={appointment}
          patientName={patientName}
        />
      ) : null}
      {changes.includes("cancelled") ? (
        <Button
          size="sm"
          variant="ghost"
          aria-haspopup="dialog"
          onClick={() =>
            openCancelBookingDialog({
              appointmentId: appointment.id,
              patientName,
            })
          }
        >
          Cancel booking
        </Button>
      ) : null}
    </>
  );
}
