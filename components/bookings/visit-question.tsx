"use client";

import { Button } from "@/components/ui/button";
import { changeStatus } from "@/lib/diary/bookings";
import { getAllowedChanges, type VisitTiming } from "@/lib/diary/status";
import type { Appointment, AppointmentStatus } from "@/lib/diary/types";

import { openCancelBookingDialog } from "./cancel-booking-dialog";

type VisitQuestionProps = {
  appointment: Appointment;
  patientName: string;
  status: AppointmentStatus;
  timing: VisitTiming;
};

/**
 * Asks what happened with the visit, so that the buttons read as answers.
 * Editing is not an answer, so its button sits beside the date instead.
 */
export function VisitQuestion({
  appointment,
  patientName,
  status,
  timing,
}: VisitQuestionProps) {
  const changes = getAllowedChanges(status, timing);
  const canBeNoShow = changes.includes("no_show");

  if (status === "arrived") {
    return (
      <div className="flex flex-col gap-3">
        <p className="type-subheading">{patientName} is waiting</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1"
            onClick={() => changeStatus(appointment.id, "completed")}
          >
            Finish visit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => changeStatus(appointment.id, "booked")}
          >
            Undo
          </Button>
        </div>
      </div>
    );
  }

  if (status !== "booked") {
    return (
      <div className="flex items-center justify-between gap-2">
        <p className="type-subheading">
          {status === "no_show"
            ? `${patientName} didn't come`
            : "This visit is finished"}
        </p>
        {changes.includes("booked") ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => changeStatus(appointment.id, "booked")}
          >
            Undo
          </Button>
        ) : null}
      </div>
    );
  }

  if (canBeNoShow) {
    // On an earlier day nobody can arrive any more, only have been seen.
    const canArrive = changes.includes("arrived");

    return (
      <div className="flex flex-col gap-3">
        <p className="type-subheading">Did {patientName} come?</p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            className="flex-1"
            onClick={() =>
              changeStatus(appointment.id, canArrive ? "arrived" : "completed")
            }
          >
            {canArrive ? "Arrived" : "Finished"}
          </Button>
          {canArrive ? (
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => changeStatus(appointment.id, "completed")}
            >
              Already seen
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => changeStatus(appointment.id, "no_show")}
          >
            No-show
          </Button>
        </div>
      </div>
    );
  }

  const cancelButton = (
    <Button
      size="sm"
      variant="ghost"
      className="text-destructive hover:text-destructive"
      aria-haspopup="dialog"
      onClick={() =>
        openCancelBookingDialog({ appointmentId: appointment.id, patientName })
      }
    >
      Cancel booking
    </Button>
  );

  // Before the day of the visit there is nothing to ask yet.
  if (!changes.includes("arrived")) {
    return <div className="-ml-3">{cancelButton}</div>;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="type-subheading">Is {patientName} here?</p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          className="flex-1"
          onClick={() => changeStatus(appointment.id, "arrived")}
        >
          Mark as arrived
        </Button>
        {cancelButton}
      </div>
    </div>
  );
}
