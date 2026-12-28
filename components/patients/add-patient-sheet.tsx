"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { useNow } from "@/lib/diary/clock";
import { addPatient } from "@/lib/diary/patients";
import { getDay } from "@/lib/diary/time";
import { getPatientHref } from "@/lib/hrefs";

import { ConsultationFields, readConsultation } from "./consultation-fields";
import { ContactFields, readContactDetails } from "./contact-fields";

export function AddPatientSheet() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        Add a patient
      </SheetTrigger>
      <FormSheetContent
        title="Add a patient"
        description="Only the name is required."
      >
        <AddPatientForm />
      </FormSheetContent>
    </Sheet>
  );
}

function AddPatientForm() {
  const router = useRouter();
  const today = getDay(useNow());
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const details = readContactDetails(form);
    const result = addPatient(details, readConsultation(form));

    setProblem(result.problem);
    if (result.patientId !== null) {
      toast.add({ title: `${details.name} added`, type: "success" });
      router.push(getPatientHref(result.patientId));
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <ContactFields today={today} />
        <FieldSet>
          <FieldLegend>First consultation</FieldLegend>
          <FieldDescription>
            Leave these empty if you haven&apos;t seen the patient yet.
          </FieldDescription>
          <ConsultationFields idPrefix="first" />
        </FieldSet>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Add patient
        </Button>
      </FieldGroup>
    </form>
  );
}
