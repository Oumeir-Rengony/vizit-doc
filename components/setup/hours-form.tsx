"use client";

import { type FormEvent, type ReactNode, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { TimePicker } from "@/components/app/time-picker";
import { Button } from "@/components/ui/button";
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
import { getInteger, getText } from "@/lib/diary/form";
import type { HoursDetails } from "@/lib/diary/setup";
import type {
  ActionResult,
  Break,
  Location,
  WorkingHours,
} from "@/lib/diary/types";

type HoursFormProps = {
  /** The locations to choose from. Never empty. */
  locations: Location[];
  /** What the form starts with. Null for new hours. */
  hours: WorkingHours | null;
  submitLabel: string;
  /** Which days the hours are for. */
  children: ReactNode;
  onSave: (form: FormData, details: HoursDetails) => ActionResult;
};

/** The inputs keep what is typed, so a row only holds what it starts with. */
type BreakRow = Break & { key: number };

/** Shared by adding and editing weekly hours. */
export function HoursForm({
  locations,
  hours,
  submitLabel,
  children,
  onSave,
}: HoursFormProps) {
  const [breakRows, setBreakRows] = useState<BreakRow[]>(() =>
    (hours?.breaks ?? []).map((pause, index) => ({ ...pause, key: index })),
  );
  const [nextKey, setNextKey] = useState(breakRows.length);
  const [problem, setProblem] = useState<string | null>(null);

  function addBreak() {
    // Most days have one break, for lunch.
    const newBreak =
      breakRows.length === 0
        ? { start: "12:00", end: "13:00", note: "Lunch" }
        : { start: "", end: "", note: "" };
    setBreakRows([...breakRows, { ...newBreak, key: nextKey }]);
    setNextKey(nextKey + 1);
  }

  function removeBreak(key: number) {
    setBreakRows((currentRows) => currentRows.filter((row) => row.key !== key));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave(form, {
      start: getText(form, "start"),
      end: getText(form, "end"),
      locationId: getInteger(form, "location") ?? locations[0].id,
      breaks: breakRows.map(({ key }) => ({
        start: getText(form, `break-start-${key}`),
        end: getText(form, `break-end-${key}`),
        note: getText(form, `break-note-${key}`, 30),
      })),
    });
    setProblem(result.problem);
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        {children}
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="hours-start">From</FieldLabel>
            <TimePicker
              id="hours-start"
              name="start"
              defaultValue={hours?.start ?? "09:00"}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="hours-end">To</FieldLabel>
            <TimePicker
              id="hours-end"
              name="end"
              defaultValue={hours?.end ?? "16:00"}
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="hours-location">Usual location</FieldLabel>
          <NativeSelect
            id="hours-location"
            name="location"
            className="w-full"
            defaultValue={hours?.locationId}
          >
            {locations.map((location) => (
              <NativeSelectOption key={location.id} value={location.id}>
                {location.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        {breakRows.map((row, index) => (
          <BreakFields
            key={row.key}
            row={row}
            number={index + 1}
            onRemove={removeBreak}
          />
        ))}
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={addBreak}
        >
          {breakRows.length === 0 ? "Add a break" : "Add another break"}
        </Button>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
}

type BreakFieldsProps = {
  row: BreakRow;
  number: number;
  onRemove: (key: number) => void;
};

function BreakFields({ row, number, onRemove }: BreakFieldsProps) {
  const { key, start, end, note } = row;

  return (
    <FieldSet className="gap-3 rounded-lg bg-muted p-3">
      <FieldLegend className="sr-only">Break {number}</FieldLegend>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor={`break-start-${key}`}>Break from</FieldLabel>
          <TimePicker
            id={`break-start-${key}`}
            name={`break-start-${key}`}
            defaultValue={start}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`break-end-${key}`}>Break to</FieldLabel>
          <TimePicker
            id={`break-end-${key}`}
            name={`break-end-${key}`}
            defaultValue={end}
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor={`break-note-${key}`}>Note, if you want</FieldLabel>
        <Input
          id={`break-note-${key}`}
          name={`break-note-${key}`}
          maxLength={30}
          className="bg-card"
          defaultValue={note}
        />
      </Field>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="-ml-3 self-start"
        aria-label={`Remove break ${number}`}
        onClick={() => onRemove(key)}
      >
        Remove break
      </Button>
    </FieldSet>
  );
}
