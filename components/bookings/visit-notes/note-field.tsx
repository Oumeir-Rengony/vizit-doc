"use client";

import { type ChangeEvent, useState } from "react";

import { MAX_LENGTH } from "@/components/patients/consultation-fields";
import { Textarea } from "@/components/ui/textarea";
import { saveNote } from "@/lib/diary/patients";
import type { Consultation, ConsultationDetails } from "@/lib/diary/types";
import { cn } from "@/lib/utils";

type NoteName = keyof ConsultationDetails;

export const NOTES: { name: NoteName; label: string; placeholder: string }[] = [
  { name: "issue", label: "Issue", placeholder: "What they came for" },
  { name: "diagnosis", label: "Diagnosis", placeholder: "What you found" },
  {
    name: "medication",
    label: "Medication given",
    placeholder: "Name, dose, how often",
  },
];

export function getNoteId(appointmentId: number, name: NoteName): string {
  return `visit-${appointmentId}-${name}`;
}

type NoteFieldProps = {
  appointmentId: number;
  name: NoteName;
  placeholder: string;
  /** Null until the doctor writes something. */
  consultation: Consultation | null;
  isLocked: boolean;
  className?: string;
};

/**
 * The text to read is also the field to type in. Each change is saved at once,
 * so nothing is lost when the popover closes.
 */
export function NoteField({
  appointmentId,
  name,
  placeholder,
  consultation,
  isLocked,
  className,
}: NoteFieldProps) {
  const savedText = consultation ? consultation[name] : "";
  // What is being typed, which can still end in a space. Null otherwise.
  const [draft, setDraft] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const text = event.target.value;
    setDraft(text);
    saveNote(appointmentId, name, text);
  }

  return (
    <Textarea
      id={getNoteId(appointmentId, name)}
      rows={1}
      maxLength={MAX_LENGTH}
      readOnly={isLocked}
      placeholder={isLocked ? "Not recorded" : placeholder}
      // The field grows with the text, so it needs no handle to resize it.
      className={cn("resize-none", className)}
      value={draft ?? savedText}
      onChange={handleChange}
      onBlur={() => setDraft(null)}
    />
  );
}
