"use client";

import { Button } from "@/components/ui/button";
import { changeStatus } from "@/lib/diary/bookings";
import { getAllowedChanges, type VisitTiming } from "@/lib/diary/status";
import type { AppointmentStatus } from "@/lib/diary/types";

import { CancelBooking } from "./cancel-booking";

type VisitActionsProps = {
  appointmentId: number;
  patientName: string;
  status: AppointmentStatus;
  timing: VisitTiming;
};

/** The buttons that move a booking along. */
export function VisitActions({
  appointmentId,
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
            onClick={() => changeStatus(appointmentId, "completed")}
          >
            Finish visit
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointmentId, "booked")}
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
          onClick={() => changeStatus(appointmentId, statusAfterArriving)}
        >
          Mark as arrived
        </Button>
      ) : null}
      {canWait && canFinish ? (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointmentId, "completed")}
        >
          Finish visit
        </Button>
      ) : null}
      {changes.includes("no_show") ? (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => changeStatus(appointmentId, "no_show")}
        >
          Mark as no-show
        </Button>
      ) : null}
      {changes.includes("cancelled") ? (
        <CancelBooking
          appointmentId={appointmentId}
          patientName={patientName}
        />
      ) : null}
    </>
  );
}
