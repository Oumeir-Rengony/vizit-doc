"use client";

import { useEffect, useRef, useState } from "react";

import { LockedDetails } from "@/components/bookings/locked-details";
import { StatusBadge } from "@/components/bookings/status-badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { formatFee } from "@/lib/diary/fee";
import { addConsultation, saveConsultation } from "@/lib/diary/patients";
import {
  canWriteDetails,
  getCurrentStatus,
  type VisitTiming,
} from "@/lib/diary/status";
import { formatDate, getDay, getTimeOfDay } from "@/lib/diary/time";
import type {
  ActionResult,
  Appointment,
  Consultation,
  ConsultationDetails,
} from "@/lib/diary/types";

import { ConsultationForm } from "./consultation-form";
import { openDeleteConsultationDialog } from "./delete-consultation-dialog";

type HistoryEntryProps = {
  patientId: number;
  title: string;
  /** Null when it is not known, or not needed. */
  locationName: string | null;
  seenAt: number;
  timing: VisitTiming;
  /** Null for a consultation without a booking. */
  appointment: Appointment | null;
  /** Null until the doctor writes something about the visit. */
  consultation: Consultation | null;
  isOpenAtFirst: boolean;
};

export function HistoryEntry({
  patientId,
  title,
  locationName,
  seenAt,
  timing,
  appointment,
  consultation,
  isOpenAtFirst,
}: HistoryEntryProps) {
  const entryRef = useRef<HTMLLIElement>(null);
  const [wantsToEdit, setWantsToEdit] = useState(isOpenAtFirst);

  // The link to a visit can point to an entry far down the history.
  useEffect(() => {
    if (isOpenAtFirst) {
      entryRef.current?.scrollIntoView({ block: "start" });
    }
  }, [isOpenAtFirst]);

  function handleSave(
    details: ConsultationDetails,
    feeInRupees: number | null,
  ): ActionResult {
    let result: ActionResult;
    if (consultation) {
      result = saveConsultation(consultation, details, feeInRupees);
    } else {
      const appointmentId = appointment ? appointment.id : null;
      const target = { patientId, appointmentId, seenAt };
      result = addConsultation(target, details, feeInRupees);
    }

    if (result.problem === null) {
      setWantsToEdit(false);
      toast.add({ title: "Consultation saved", type: "success" });
    }
    return result;
  }

  const date = formatDate(getDay(seenAt));
  const status = appointment
    ? getCurrentStatus(appointment.status, timing)
    : "completed";
  const isEarlierDay = timing === "earlier_day";
  // Without a booking there is no status, so only the day can lock it.
  const canWrite = appointment
    ? canWriteDetails(status, timing)
    : !isEarlierDay;
  const isEditing = wantsToEdit && canWrite;
  const idPrefix = appointment
    ? `visit-${appointment.id}`
    : `consultation-${consultation?.id}`;

  return (
    <li
      ref={entryRef}
      className="grid scroll-mt-4 gap-x-6 gap-y-2 border-t py-5 md:grid-cols-[7.5rem_minmax(0,1fr)]"
    >
      <p className="flex gap-2 md:flex-col md:gap-0">
        <span className="font-semibold">{date}</span>
        <span className="text-muted-foreground">{getTimeOfDay(seenAt)}</span>
      </p>
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <h3 className="type-subheading flex flex-wrap items-center gap-2">
            {title}
            {status === "completed" ? null : (
              <StatusBadge status={status} timing={timing} />
            )}
          </h3>
          {locationName ? (
            <p className="text-sm text-muted-foreground">{locationName}</p>
          ) : null}
        </div>
        {canWrite || isEarlierDay ? null : <LockedDetails status={status} />}
        {isEditing ? (
          <ConsultationForm
            idPrefix={idPrefix}
            details={consultation ?? undefined}
            appointment={appointment}
            onSave={handleSave}
            onCancel={() => setWantsToEdit(false)}
          />
        ) : null}
        {!isEditing && consultation ? (
          <>
            <ConsultationText
              consultation={consultation}
              feeInRupees={appointment ? appointment.feeInRupees : null}
            />
            {canWrite ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setWantsToEdit(true)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  aria-haspopup="dialog"
                  onClick={() =>
                    openDeleteConsultationDialog({
                      consultationId: consultation.id,
                      date,
                    })
                  }
                >
                  Delete
                </Button>
              </div>
            ) : null}
          </>
        ) : null}
        {!canWrite && !consultation ? (
          <p className="text-muted-foreground">Nothing was written.</p>
        ) : null}
        {canWrite && !isEditing && !consultation ? (
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => setWantsToEdit(true)}
          >
            Add issue, diagnosis and medication
          </Button>
        ) : null}
      </div>
    </li>
  );
}

type ConsultationTextProps = {
  consultation: Consultation;
  /** Null when there is none to show. */
  feeInRupees: number | null;
};

function ConsultationText({
  consultation,
  feeInRupees,
}: ConsultationTextProps) {
  return (
    <dl className="grid gap-x-4 gap-y-1 wrap-anywhere whitespace-pre-line sm:grid-cols-[9rem_minmax(0,1fr)] [&_dt]:text-muted-foreground">
      <dt>Issue</dt>
      <dd>{consultation.issue || "Not recorded"}</dd>
      <dt>Diagnosis</dt>
      <dd>{consultation.diagnosis || "Not recorded"}</dd>
      <dt>Medication given</dt>
      <dd>{consultation.medication || "None"}</dd>
      {feeInRupees === null ? null : (
        <>
          <dt>Fee</dt>
          <dd>{formatFee(feeInRupees)}</dd>
        </>
      )}
    </dl>
  );
}
