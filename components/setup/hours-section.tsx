"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { getInteger, getText } from "@/lib/diary/form";
import { addHours, removeHours, WEEKDAYS } from "@/lib/diary/setup";
import type { Clinic, WorkingHours } from "@/lib/diary/types";

import { SetupSection } from "./setup-section";

type HoursSectionProps = {
  workingHours: WorkingHours[];
  clinics: Clinic[];
};

export function HoursSection({ workingHours, clinics }: HoursSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeClinics = clinics.filter((clinic) => clinic.isActive);

  function handleAdded() {
    setIsOpen(false);
    toast.add({ title: "Weekly hours added", type: "success" });
  }

  return (
    <SetupSection id="hours" title="Weekly hours">
      <p>
        When you work, and where you usually are. Each booking can still be at
        any location.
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
              clinics={clinics}
            />
          ))}
        </dl>
      )}
      {activeClinics.length > 0 ? (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger render={<Button variant="outline" />}>
            Add hours
          </SheetTrigger>
          <FormSheetContent
            title="Add hours"
            description="The same hours can be added to several days at once."
          >
            <HoursForm clinics={activeClinics} onAdded={handleAdded} />
          </FormSheetContent>
        </Sheet>
      ) : null}
    </SetupSection>
  );
}

type WeekdayRowProps = {
  name: string;
  sessions: WorkingHours[];
  clinics: Clinic[];
};

function WeekdayRow({ name, sessions, clinics }: WeekdayRowProps) {
  return (
    <div className="grid items-start gap-x-6 gap-y-1 border-t py-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="font-semibold sm:py-1.5">{name}</dt>
      <dd>
        {sessions.length === 0 ? (
          <span className="block text-muted-foreground sm:py-1.5">Closed</span>
        ) : (
          <ul>
            {sessions.map((hours) => {
              const clinic = clinics.find(
                (candidate) => candidate.id === hours.clinicId,
              );
              return (
                <SessionRow
                  key={hours.id}
                  weekdayName={name}
                  hours={hours}
                  clinicName={clinic?.name ?? ""}
                />
              );
            })}
          </ul>
        )}
      </dd>
    </div>
  );
}

type SessionRowProps = {
  weekdayName: string;
  hours: WorkingHours;
  clinicName: string;
};

function SessionRow({ weekdayName, hours, clinicName }: SessionRowProps) {
  const times = `${hours.start} to ${hours.end}`;

  return (
    <li className="flex items-center justify-between gap-4 py-1 sm:py-0">
      <span>
        {times}, usually at {clinicName}
      </span>
      <Button
        size="sm"
        variant="ghost"
        aria-label={`Remove ${weekdayName}, ${times}`}
        onClick={() => removeHours(hours.id)}
      >
        Remove
      </Button>
    </li>
  );
}

type HoursFormProps = {
  clinics: Clinic[];
  onAdded: () => void;
};

function HoursForm({ clinics, onAdded }: HoursFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = addHours({
      weekdays: form.getAll("weekday").map(Number),
      start: getText(form, "start"),
      end: getText(form, "end"),
      clinicId: getInteger(form, "clinic") ?? clinics[0].id,
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onAdded();
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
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
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="hours-start">From</FieldLabel>
            <Input
              id="hours-start"
              name="start"
              type="time"
              required
              defaultValue="09:00"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="hours-end">To</FieldLabel>
            <Input
              id="hours-end"
              name="end"
              type="time"
              required
              defaultValue="16:00"
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="hours-clinic">Usual location</FieldLabel>
          <NativeSelect id="hours-clinic" name="clinic" className="w-full">
            {clinics.map((clinic) => (
              <NativeSelectOption key={clinic.id} value={clinic.id}>
                {clinic.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Add hours
        </Button>
      </FieldGroup>
    </form>
  );
}
