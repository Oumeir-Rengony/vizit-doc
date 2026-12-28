"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { getText } from "@/lib/diary/form";
import { addClinic, AREAS } from "@/lib/diary/setup";
import type { Clinic } from "@/lib/diary/types";

import { SetupSection } from "./setup-section";

export function ClinicsSection({ clinics }: { clinics: Clinic[] }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleAdded() {
    setIsOpen(false);
    toast.add({ title: "Place added", type: "success" });
  }

  return (
    <SetupSection id="places" title="Where you see patients">
      <ul className="flex flex-col gap-3">
        {clinics.map((clinic) => (
          <li key={clinic.id}>
            <span className="block font-semibold">{clinic.name}</span>
            {clinic.address}, {clinic.area}
          </li>
        ))}
      </ul>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger render={<Button variant="outline" />}>
          Add a place
        </SheetTrigger>
        <FormSheetContent
          title="Add a place"
          description="A clinic or practice where you see patients."
        >
          <ClinicForm onAdded={handleAdded} />
        </FormSheetContent>
      </Sheet>
    </SetupSection>
  );
}

function ClinicForm({ onAdded }: { onAdded: () => void }) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = addClinic({
      name: getText(form, "name", 80),
      address: getText(form, "address", 120),
      area: getText(form, "area"),
      phone: getText(form, "phone", 30),
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onAdded();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="clinic-name">Name</FieldLabel>
          <Input id="clinic-name" name="name" required maxLength={80} />
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-address">Address</FieldLabel>
          <Input id="clinic-address" name="address" required maxLength={120} />
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-area">Area</FieldLabel>
          <NativeSelect id="clinic-area" name="area" className="w-full">
            {AREAS.map((area) => (
              <NativeSelectOption key={area} value={area}>
                {area}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-phone">Phone, if it has one</FieldLabel>
          <Input id="clinic-phone" name="phone" type="tel" maxLength={30} />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Add place
        </Button>
      </FieldGroup>
    </form>
  );
}
