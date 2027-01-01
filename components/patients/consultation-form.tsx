"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getInteger } from "@/lib/diary/form";
import type {
  ActionResult,
  Appointment,
  ConsultationDetails,
} from "@/lib/diary/types";

import { ConsultationFields, readConsultation } from "./consultation-fields";

type ConsultationFormProps = {
  idPrefix: string;
  details?: ConsultationDetails;
  /** The booking that holds the fee. Null when there is none. */
  appointment: Appointment | null;
  /** Saves the consultation, or says why it could not. */
  onSave: (
    details: ConsultationDetails,
    feeInRupees: number | null,
  ) => ActionResult;
  onCancel: () => void;
};

export function ConsultationForm({
  idPrefix,
  details,
  appointment,
  onSave,
  onCancel,
}: ConsultationFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave(readConsultation(form), getInteger(form, "fee"));
    setProblem(result.problem);
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <ConsultationFields idPrefix={idPrefix} details={details} />
        {appointment ? (
          <Field className="w-32">
            <FieldLabel htmlFor={`${idPrefix}-fee`}>Fee, Rs</FieldLabel>
            <Input
              id={`${idPrefix}-fee`}
              name="fee"
              type="number"
              min={0}
              required={appointment.visitTypeId !== null}
              defaultValue={appointment.feeInRupees ?? ""}
            />
          </Field>
        ) : null}
        <FormProblem problem={problem} />
        <DemoNotice />
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save consultation</Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Close without saving
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
