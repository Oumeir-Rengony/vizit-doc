"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { describeAllergies } from "@/lib/diary/patients";
import type { Patient } from "@/lib/diary/types";
import { cn } from "@/lib/utils";

import { SummaryForm } from "./summary-form";

/** What the doctor must know before anything else. */
export function PatientSummary({ patient }: { patient: Patient }) {
  return (
    <section
      aria-label="At a glance"
      className="flex flex-col gap-4 rounded-xl bg-card p-4 sm:p-5"
    >
      <dl className="grid gap-3 md:grid-cols-3">
        <SummaryItem
          title="Allergies"
          text={describeAllergies(patient.allergies)}
          className={
            patient.allergies
              ? "bg-allergy text-allergy-foreground"
              : "bg-background"
          }
        />
        <SummaryItem
          title="Conditions"
          text={patient.conditions || "None recorded"}
          className="bg-background"
        />
        <SummaryItem
          title="Regular medicines"
          text={patient.medicines || "None recorded"}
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
      <dd className="wrap-anywhere whitespace-pre-line">{text}</dd>
    </div>
  );
}

function EditSummarySheet({ patient }: { patient: Patient }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSaved() {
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
        <SummaryForm patient={patient} onSaved={handleSaved} />
      </FormSheetContent>
    </Sheet>
  );
}
