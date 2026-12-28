"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { getText } from "@/lib/diary/form";
import { saveMedicalSummary } from "@/lib/diary/patients";
import type { Patient } from "@/lib/diary/types";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 500;

/** What the doctor must know before anything else. */
export function PatientSummary({ patient }: { patient: Patient }) {
  const hasAllergies = patient.allergies !== "";

  return (
    <section
      aria-label="At a glance"
      className="flex flex-col gap-4 rounded-xl bg-card p-4 sm:p-5"
    >
      <dl className="grid gap-3 md:grid-cols-3">
        <SummaryItem
          title="Allergies"
          text={patient.allergies}
          className={
            hasAllergies ? "bg-allergy text-allergy-foreground" : "bg-background"
          }
        />
        <SummaryItem
          title="Conditions"
          text={patient.conditions}
          className="bg-background"
        />
        <SummaryItem
          title="Regular medicines"
          text={patient.medicines}
          className="bg-background"
        />
      </dl>
      <EditSummarySheet patient={patient} />
    </section>
  );
}

type SummaryItemProps = {
  title: string;
  text: string;
  className: string;
};

function SummaryItem({ title, text, className }: SummaryItemProps) {
  return (
    <div className={cn("rounded-lg px-4 py-3", className)}>
      <dt className="font-semibold">{title}</dt>
      <dd className="wrap-anywhere whitespace-pre-line">
        {text || "None recorded"}
      </dd>
    </div>
  );
}

function EditSummarySheet({ patient }: { patient: Patient }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    saveMedicalSummary(patient.id, {
      allergies: getText(form, "allergies", MAX_LENGTH),
      conditions: getText(form, "conditions", MAX_LENGTH),
      medicines: getText(form, "medicines", MAX_LENGTH),
    });
    setIsOpen(false);
    toast.add({ title: "Medical summary saved", type: "success" });
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-auto min-h-9.5 self-start py-1.5 text-left whitespace-normal"
          />
        }
      >
        Edit allergies, conditions and medicines
      </SheetTrigger>
      <FormSheetContent
        title="Medical summary"
        description="Allergies show next to the patient's name everywhere."
      >
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="summary-allergies">Allergies</FieldLabel>
              <Textarea
                id="summary-allergies"
                name="allergies"
                maxLength={MAX_LENGTH}
                defaultValue={patient.allergies}
              />
            </Field>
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
              <FieldLabel htmlFor="summary-medicines">
                Regular medicines
              </FieldLabel>
              <Textarea
                id="summary-medicines"
                name="medicines"
                maxLength={MAX_LENGTH}
                defaultValue={patient.medicines}
              />
            </Field>
            <DemoNotice />
            <Button type="submit" size="lg">
              Save medical summary
            </Button>
          </FieldGroup>
        </form>
      </FormSheetContent>
    </Sheet>
  );
}
