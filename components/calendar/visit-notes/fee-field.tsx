"use client";

import { type ChangeEvent, useState } from "react";

import { Input } from "@/components/ui/input";
import { toInteger } from "@/lib/diary/form";
import { saveFee } from "@/lib/diary/patients";
import type { Appointment } from "@/lib/diary/types";

export function getFeeId(appointmentId: number): string {
  return `visit-${appointmentId}-fee`;
}

type FeeFieldProps = {
  appointment: Appointment;
  isLocked: boolean;
  className?: string;
};

/** The final fee of this booking. Each valid change is saved at once. */
export function FeeField({ appointment, isLocked, className }: FeeFieldProps) {
  const { id: appointmentId, feeInRupees } = appointment;
  const savedFee = feeInRupees === null ? "" : String(feeInRupees);
  // What is being typed, which may not be a valid fee yet. Null otherwise.
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const problemId = `${getFeeId(appointmentId)}-problem`;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const text = event.target.value;
    setDraft(text);
    const result = saveFee(appointmentId, toInteger(text));
    setProblem(result.problem);
  }

  // Goes back to the last valid fee, so the field always shows what is saved.
  function handleBlur() {
    setDraft(null);
    setProblem(null);
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Input
        id={getFeeId(appointmentId)}
        type="number"
        min={0}
        readOnly={isLocked}
        placeholder={isLocked ? "Not recorded" : undefined}
        aria-invalid={problem !== null}
        aria-describedby={problem === null ? undefined : problemId}
        className={className}
        value={draft ?? savedFee}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {problem === null ? null : (
        <p id={problemId} role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}
