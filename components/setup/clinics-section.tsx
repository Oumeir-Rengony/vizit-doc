"use client";

import { type FormEvent, useState } from "react";

import { LocationBadge } from "@/components/app/location-badge";
import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { getText } from "@/lib/diary/form";
import { AREAS, removeClinic, saveClinic } from "@/lib/diary/setup";
import type { Clinic } from "@/lib/diary/types";

import { SetupSection } from "./setup-section";

export function ClinicsSection({ clinics }: { clinics: Clinic[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const activeClinics = clinics.filter((clinic) => clinic.isActive);

  function handleAdded() {
    setIsOpen(false);
    toast.add({ title: "Location added", type: "success" });
  }

  return (
    <SetupSection id="locations" title="Locations">
      {activeClinics.length === 0 ? (
        <p>Add the first location where you see patients.</p>
      ) : (
        <ul className="w-full">
          {activeClinics.map((clinic) => (
            <ClinicRow key={clinic.id} clinic={clinic} />
          ))}
        </ul>
      )}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger render={<Button variant="outline" />}>
          Add a location
        </SheetTrigger>
        <FormSheetContent
          title="Add a location"
          description="A clinic or practice where you see patients."
        >
          <ClinicForm clinic={null} onSaved={handleAdded} />
        </FormSheetContent>
      </Sheet>
    </SetupSection>
  );
}

function ClinicRow({ clinic }: { clinic: Clinic }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSaved() {
    setIsOpen(false);
    toast.add({ title: "Location saved", type: "success" });
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t py-3">
      <div>
        <span className="flex items-center gap-2 font-semibold">
          {clinic.name}
          <LocationBadge shortName={clinic.shortName} />
        </span>
        {clinic.address}, {clinic.area}
      </div>
      <div className="flex gap-1">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger
            render={
              <Button
                size="sm"
                variant="outline"
                aria-label={`Edit ${clinic.name}`}
              />
            }
          >
            Edit
          </SheetTrigger>
          <FormSheetContent
            title="Edit location"
            description="Bookings at this location show the new details too."
          >
            <ClinicForm clinic={clinic} onSaved={handleSaved} />
          </FormSheetContent>
        </Sheet>
        <RemoveClinic clinic={clinic} />
      </div>
    </li>
  );
}

function RemoveClinic({ clinic }: { clinic: Clinic }) {
  function handleRemove() {
    removeClinic(clinic.id);
    toast.add({ title: `${clinic.name} removed`, type: "success" });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Remove ${clinic.name}`}
          />
        }
      >
        Remove
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {clinic.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            The working hours you usually spend there are removed too. Bookings
            stay in the calendar. Press one there to change its location.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep location</AlertDialogCancel>
          <AlertDialogAction onClick={handleRemove}>
            Remove location
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

type ClinicFormProps = {
  /** Null when adding a new location. */
  clinic: Clinic | null;
  onSaved: () => void;
};

function ClinicForm({ clinic, onSaved }: ClinicFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = saveClinic(clinic ? clinic.id : null, {
      name: getText(form, "name", 80),
      shortName: getText(form, "short-name", 3),
      address: getText(form, "address", 120),
      area: getText(form, "area"),
      phone: getText(form, "phone", 30),
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onSaved();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="clinic-name">Name</FieldLabel>
          <Input
            id="clinic-name"
            name="name"
            required
            maxLength={80}
            defaultValue={clinic?.name}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-short-name">Short name</FieldLabel>
          <Input
            id="clinic-short-name"
            name="short-name"
            required
            maxLength={3}
            aria-describedby="clinic-short-name-hint"
            defaultValue={clinic?.shortName}
          />
          <FieldDescription id="clinic-short-name-hint">
            Up to 3 letters, such as BR. It marks each booking in the calendar.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-address">Address</FieldLabel>
          <Input
            id="clinic-address"
            name="address"
            required
            maxLength={120}
            defaultValue={clinic?.address}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-area">Area</FieldLabel>
          <NativeSelect
            id="clinic-area"
            name="area"
            className="w-full"
            defaultValue={clinic?.area}
          >
            {AREAS.map((area) => (
              <NativeSelectOption key={area} value={area}>
                {area}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="clinic-phone">Phone, if it has one</FieldLabel>
          <Input
            id="clinic-phone"
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={clinic?.phone}
          />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          {clinic ? "Save location" : "Add location"}
        </Button>
      </FieldGroup>
    </form>
  );
}
