"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { getText } from "@/lib/diary/form";
import { saveMedicalSummary } from "@/lib/diary/patients";
import type { Patient } from "@/lib/diary/types";

import { AllergiesFields, readAllergies } from "./allergies-fields";

const MAX_LENGTH = 500;

type SummaryFormProps = { patient: Patient; onSaved: () => void };

export function SummaryForm({ patient, onSaved }: SummaryFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const answer = readAllergies(form);
    setProblem(answer.problem);
    if (answer.problem !== null) return;

    saveMedicalSummary(patient.id, {
      allergies: answer.allergies,
      conditions: getText(form, "conditions", MAX_LENGTH),
      medicines: getText(form, "medicines", MAX_LENGTH),
    });
    onSaved();
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <AllergiesFields allergies={patient.allergies} />
        <Field>
          <FieldLabel htmlFor="summary-conditions">Conditions</FieldLabel>
          <Textarea
            id="summary-conditions"
            name="conditions"
            maxLength={MAX_LENGTH}
            defaultValue={patient.conditions}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="summary-medicines">Regular medicines</FieldLabel>
          <Textarea
            id="summary-medicines"
            name="medicines"
            maxLength={MAX_LENGTH}
            defaultValue={patient.medicines}
          />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Save medical summary
        </Button>
      </FieldGroup>
    </form>
  );
}
