"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import type { ActionResult, ConsultationDetails } from "@/lib/diary/types";

import { ConsultationFields, readConsultation } from "./consultation-fields";

type ConsultationFormProps = {
  idPrefix: string;
  details?: ConsultationDetails;
  /** Saves the consultation, or says why it could not. */
  onSave: (details: ConsultationDetails) => ActionResult;
  onCancel: () => void;
};

export function ConsultationForm({
  idPrefix,
  details,
  onSave,
  onCancel,
}: ConsultationFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave(readConsultation(form));
    setProblem(result.problem);
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <ConsultationFields idPrefix={idPrefix} details={details} />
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
