import { LockedDetails } from "@/components/bookings/locked-details";
import { canWriteDetails, type VisitTiming } from "@/lib/diary/status";
import type {
  Appointment,
  AppointmentStatus,
  Consultation,
  Location,
  Patient,
} from "@/lib/diary/types";

import { FeeField, getFeeId } from "./fee-field";
import { getNoteId, NoteField, NOTES } from "./note-field";
import { VisitFacts } from "./visit-facts";

// Looks like the facts above it, with a line to write on.
const LINE_CLASSES =
  "min-h-10 rounded-none border-0 border-b border-input bg-transparent px-0 hover:bg-muted focus-visible:bg-muted focus-visible:ring-0 focus-visible:shadow-[inset_0_-2px_0_var(--ring)]";
// Without the line, so that it does not look like a place to write.
const LOCKED_CLASSES =
  "min-h-10 rounded-none border-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:shadow-[inset_0_-2px_0_var(--ring)]";

type VisitNotesProps = {
  appointment: Appointment;
  patient: Patient;
  location: Location;
  /** Null until the doctor writes something. */
  consultation: Consultation | null;
  status: AppointmentStatus;
  timing: VisitTiming;
};

/** What to know about the patient, and what the doctor writes about the visit. */
export function VisitNotes({
  appointment,
  patient,
  location,
  consultation,
  status,
  timing,
}: VisitNotesProps) {
  const isLocked = !canWriteDetails(status, timing);
  const canUnlock = isLocked && timing !== "earlier_day";
  const fieldClasses = isLocked ? LOCKED_CLASSES : LINE_CLASSES;

  return (
    <>
      <VisitFacts patient={patient} location={location} />
      {canUnlock ? <LockedDetails status={status} /> : null}
      <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-3 gap-y-1">
        {NOTES.map(({ name, label, placeholder }) => (
          <div key={name} className="col-span-2 grid grid-cols-subgrid">
            <label
              htmlFor={getNoteId(appointment.id, name)}
              className="py-2 text-muted-foreground"
            >
              {label}
            </label>
            <NoteField
              appointmentId={appointment.id}
              name={name}
              placeholder={placeholder}
              consultation={consultation}
              isLocked={isLocked}
              className={fieldClasses}
            />
          </div>
        ))}
        <label
          htmlFor={getFeeId(appointment.id)}
          className="py-2 text-muted-foreground"
        >
          Fee, Rs
        </label>
        <FeeField
          appointment={appointment}
          isLocked={isLocked}
          className={fieldClasses}
        />
      </div>
    </>
  );
}
