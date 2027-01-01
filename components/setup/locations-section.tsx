"use client";

import { type FormEvent, useState } from "react";

import { LocationBadge } from "@/components/app/location-badge";
import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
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
import { AREAS, saveLocation } from "@/lib/diary/setup";
import type { Location } from "@/lib/diary/types";

import {
  openRemoveLocationDialog,
  RemoveLocationDialog,
} from "./remove-location-dialog";
import { SetupSection } from "./setup-section";

export function LocationsSection({ locations }: { locations: Location[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const activeLocations = locations.filter((location) => location.isActive);

  function handleAdded() {
    setIsOpen(false);
    toast.add({ title: "Location added", type: "success" });
  }

  return (
    <SetupSection id="locations" title="Locations">
      {activeLocations.length === 0 ? (
        <p>Add the first location where you see patients.</p>
      ) : (
        <ul className="w-full">
          {activeLocations.map((location) => (
            <LocationRow key={location.id} location={location} />
          ))}
        </ul>
      )}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger render={<Button variant="outline" />}>
          Add a location
        </SheetTrigger>
        <FormSheetContent
          title="Add a location"
          description="Anywhere you see patients, such as your own cabinet or a clinic."
        >
          <LocationForm location={null} onSaved={handleAdded} />
        </FormSheetContent>
      </Sheet>
      <RemoveLocationDialog />
    </SetupSection>
  );
}

function LocationRow({ location }: { location: Location }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSaved() {
    setIsOpen(false);
    toast.add({ title: "Location saved", type: "success" });
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t py-3">
      <div>
        <span className="flex items-center gap-2 font-semibold">
          {location.name}
          <LocationBadge shortName={location.shortName} />
        </span>
        {location.address}, {location.area}
      </div>
      <div className="flex gap-1">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger
            render={
              <Button
                size="sm"
                variant="outline"
                aria-label={`Edit ${location.name}`}
              />
            }
          >
            Edit
          </SheetTrigger>
          <FormSheetContent
            title="Edit location"
            description="Bookings at this location show the new details too."
          >
            <LocationForm location={location} onSaved={handleSaved} />
          </FormSheetContent>
        </Sheet>
        <Button
          size="sm"
          variant="ghost"
          aria-haspopup="dialog"
          aria-label={`Remove ${location.name}`}
          onClick={() => openRemoveLocationDialog(location)}
        >
          Remove
        </Button>
      </div>
    </li>
  );
}

type LocationFormProps = {
  /** Null when adding a new location. */
  location: Location | null;
  onSaved: () => void;
};

function LocationForm({ location, onSaved }: LocationFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = saveLocation(location ? location.id : null, {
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
          <FieldLabel htmlFor="location-name">Name</FieldLabel>
          <Input
            id="location-name"
            name="name"
            required
            maxLength={80}
            defaultValue={location?.name}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="location-short-name">Short name</FieldLabel>
          <Input
            id="location-short-name"
            name="short-name"
            required
            maxLength={3}
            aria-describedby="location-short-name-hint"
            defaultValue={location?.shortName}
          />
          <FieldDescription id="location-short-name-hint">
            Up to 3 letters, such as BR. It marks each booking in the calendar.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="location-address">Address</FieldLabel>
          <Input
            id="location-address"
            name="address"
            required
            maxLength={120}
            defaultValue={location?.address}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="location-area">Area</FieldLabel>
          <NativeSelect
            id="location-area"
            name="area"
            className="w-full"
            defaultValue={location?.area}
          >
            {AREAS.map((area) => (
              <NativeSelectOption key={area} value={area}>
                {area}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="location-phone">Phone, if it has one</FieldLabel>
          <Input
            id="location-phone"
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={location?.phone}
          />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          {location ? "Save location" : "Add location"}
        </Button>
      </FieldGroup>
    </form>
  );
}
