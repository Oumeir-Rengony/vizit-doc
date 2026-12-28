"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { getText } from "@/lib/diary/form";
import { saveContactDetails } from "@/lib/diary/patients";
import type { Patient } from "@/lib/diary/types";

import { ContactFields, readContactDetails } from "./contact-fields";

type EditContactSheetProps = {
  patient: Patient;
  today: string;
};

export function EditContactSheet({ patient, today }: EditContactSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSaved() {
    setIsOpen(false);
    toast.add({ title: "Contact details saved", type: "success" });
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        Edit contact details
      </SheetTrigger>
      <FormSheetContent
        title="Contact details"
        description="How to reach this patient."
      >
        <ContactForm patient={patient} today={today} onSaved={handleSaved} />
      </FormSheetContent>
    </Sheet>
  );
}

type ContactFormProps = EditContactSheetProps & { onSaved: () => void };

function ContactForm({ patient, today, onSaved }: ContactFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const language = getText(form, "language") === "fr" ? "fr" : "en";
    const result = saveContactDetails(
      patient.id,
      readContactDetails(form),
      language,
    );

    setProblem(result.problem);
    if (result.problem === null) {
      onSaved();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <ContactFields today={today} details={patient} />
        <Field>
          <FieldLabel htmlFor="patient-language">Messages in</FieldLabel>
          <NativeSelect
            id="patient-language"
            name="language"
            className="w-full"
            defaultValue={patient.language}
          >
            <NativeSelectOption value="en">English</NativeSelectOption>
            <NativeSelectOption value="fr">French</NativeSelectOption>
          </NativeSelect>
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Save contact details
        </Button>
      </FieldGroup>
    </form>
  );
}
