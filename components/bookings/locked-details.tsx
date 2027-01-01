import { LockIcon } from "lucide-react";

import type { AppointmentStatus } from "@/lib/diary/types";

/**
 * One line that says how to unlock the notes and the fee. Only for the day of
 * the visit: after that they stay locked, and nobody expects to change them.
 */
export function LockedDetails({ status }: { status: AppointmentStatus }) {
  return (
    <p className="flex items-center gap-2 rounded-md bg-waiting px-2 py-1 text-sm text-waiting-foreground">
      <LockIcon aria-hidden className="size-4 shrink-0" />
      {status === "booked"
        ? "Mark as arrived to fill these in"
        : "Locked. Press Undo in the calendar to edit"}
    </p>
  );
}
