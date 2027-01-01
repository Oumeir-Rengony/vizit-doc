"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { describeBreaks } from "@/lib/diary/schedule";
import {
  addHours,
  changeHours,
  findSameHours,
  type HoursDetails,
  removeHours,
  WEEKDAYS,
} from "@/lib/diary/setup";
import type { ActionResult, Location, WorkingHours } from "@/lib/diary/types";

import { HoursForm } from "./hours-form";
import { SetupSection } from "./setup-section";

type HoursSectionProps = {
  workingHours: WorkingHours[];
  locations: Location[];
};

export function HoursSection({ workingHours, locations }: HoursSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeLocations = locations.filter((location) => location.isActive);

  function handleAdded() {
    setIsOpen(false);
    toast.add({ title: "Weekly hours added", type: "success" });
  }

  return (
    <SetupSection id="hours" title="Weekly hours">
      <p>
        When you work, and where you usually are. Each booking can still be at
        any location. For a full day, add the hours once and give them a break.
      </p>
      {workingHours.length === 0 ? (
        <p>No weekly hours yet, so the whole calendar shows as closed.</p>
      ) : (
        <dl className="w-full">
          {WEEKDAYS.map((weekday) => (
            <WeekdayRow
              key={weekday.number}
              name={weekday.name}
              sessions={workingHours
                .filter((hours) => hours.weekday === weekday.number)
                .toSorted((first, second) =>
                  first.start.localeCompare(second.start),
                )}
              allHours={workingHours}
              locations={locations}
            />
          ))}
        </dl>
      )}
      {activeLocations.length > 0 ? (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger render={<Button variant="outline" />}>
            Add hours
          </SheetTrigger>
          <FormSheetContent
            title="Add hours"
            description="The same hours can be added to several days at once."
          >
            <AddHoursForm locations={activeLocations} onAdded={handleAdded} />
          </FormSheetContent>
        </Sheet>
      ) : null}
    </SetupSection>
  );
}

type AddHoursFormProps = { locations: Location[]; onAdded: () => void };

function AddHoursForm({ locations, onAdded }: AddHoursFormProps) {
  function handleSave(form: FormData, details: HoursDetails): ActionResult {
    const weekdays = form.getAll("weekday").map(Number);
    const result = addHours(weekdays, details);
    if (result.problem === null) {
      onAdded();
    }
    return result;
  }

  return (
    <HoursForm
      locations={locations}
      hours={null}
      submitLabel="Add hours"
      onSave={handleSave}
    >
      <FieldSet>
        <FieldLegend variant="label">Days</FieldLegend>
        <div className="grid grid-cols-2 gap-3">
          {WEEKDAYS.map((weekday) => (
            <Field key={weekday.number} orientation="horizontal">
              <Checkbox
                id={`weekday-${weekday.number}`}
                name="weekday"
                value={String(weekday.number)}
              />
              <FieldLabel
                htmlFor={`weekday-${weekday.number}`}
                className="font-normal"
              >
                {weekday.name}
              </FieldLabel>
            </Field>
          ))}
        </div>
      </FieldSet>
    </HoursForm>
  );
}

type WeekdayRowProps = {
  name: string;
  sessions: WorkingHours[];
  allHours: WorkingHours[];
  locations: Location[];
};

function WeekdayRow({ name, sessions, allHours, locations }: WeekdayRowProps) {
  return (
    <div className="grid items-start gap-x-6 gap-y-1 border-t py-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="font-semibold sm:py-1.5">{name}</dt>
      <dd>
        {sessions.length === 0 ? (
          <span className="block text-muted-foreground sm:py-1.5">Closed</span>
        ) : (
          <ul>
            {sessions.map((hours) => (
              <HoursRow
                key={hours.id}
                weekdayName={name}
                hours={hours}
                allHours={allHours}
                locations={locations}
              />
            ))}
          </ul>
        )}
      </dd>
    </div>
  );
}

type HoursRowProps = {
  weekdayName: string;
  hours: WorkingHours;
  allHours: WorkingHours[];
  locations: Location[];
};

function HoursRow({ weekdayName, hours, allHours, locations }: HoursRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const times = `${hours.start} to ${hours.end}`;
  const location = locations.find(
    (candidate) => candidate.id === hours.locationId,
  );

  function handleSaved() {
    setIsOpen(false);
    toast.add({ title: "Weekly hours saved", type: "success" });
  }

  return (
    <li className="flex items-start justify-between gap-4 py-1 sm:py-0">
      <div className="sm:py-1.5">
        {times}, usually at {location?.name}
        {hours.breaks.length > 0 ? (
          <span className="block text-sm text-muted-foreground">
            {describeBreaks(hours.breaks)}
          </span>
        ) : null}
      </div>
      <div className="flex gap-1">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger
            render={
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Edit ${weekdayName}, ${times}`}
              />
            }
          >
            Edit
          </SheetTrigger>
          <FormSheetContent
            title={`Edit ${weekdayName}`}
            description="Change the hours, the usual location or the breaks."
          >
            <EditHoursForm
              hours={hours}
              allHours={allHours}
              locations={locations}
              onSaved={handleSaved}
            />
          </FormSheetContent>
        </Sheet>
        <Button
          size="sm"
          variant="ghost"
          aria-label={`Remove ${weekdayName}, ${times}`}
          onClick={() => removeHours(hours.id)}
        >
          Remove
        </Button>
      </div>
    </li>
  );
}

type EditHoursFormProps = {
  hours: WorkingHours;
  allHours: WorkingHours[];
  locations: Location[];
  onSaved: () => void;
};

function EditHoursForm({
  hours,
  allHours,
  locations,
  onSaved,
}: EditHoursFormProps) {
  const sameHours = findSameHours(hours, allHours);
  const sameDayNames = WEEKDAYS.filter((weekday) =>
    sameHours.some((candidate) => candidate.weekday === weekday.number),
  ).map((weekday) => weekday.name);

  function handleSave(form: FormData, details: HoursDetails): ActionResult {
    const changesSameHours = form.get("same-hours") !== null;
    const sameHoursIds = sameHours.map((candidate) => candidate.id);
    const hoursIds = changesSameHours
      ? [hours.id, ...sameHoursIds]
      : [hours.id];

    const result = changeHours(hoursIds, details);
    if (result.problem === null) {
      onSaved();
    }
    return result;
  }

  return (
    <HoursForm
      locations={locations.filter((location) => location.isActive)}
      hours={hours}
      submitLabel="Save hours"
      onSave={handleSave}
    >
      {sameDayNames.length > 0 ? (
        <Field orientation="horizontal">
          <Checkbox id="same-hours" name="same-hours" />
          <FieldLabel htmlFor="same-hours" className="font-normal">
            Also change {sameDayNames.join(", ")}, with the same hours
          </FieldLabel>
        </Field>
      ) : null}
    </HoursForm>
  );
}
