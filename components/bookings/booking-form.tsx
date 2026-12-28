"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { addBooking } from "@/lib/diary/bookings";
import { useNow } from "@/lib/diary/clock";
import { getInteger, getText } from "@/lib/diary/form";
import { useDiary } from "@/lib/diary/store";
import { getDay, getTimeOfDay, MINUTE_MS } from "@/lib/diary/time";
import type { BookingSource } from "@/lib/diary/types";

import { PatientPicker } from "./patient-picker";

const FIVE_MINUTES_MS = 5 * MINUTE_MS;

type BookingFormProps = {
  day: string;
  /** Called with the day of the new booking. */
  onAdded: (day: string) => void;
};

export function BookingForm({ day, onAdded }: BookingFormProps) {
  const { visitTypes, clinics } = useDiary();
  const now = useNow();
  const [source, setSource] = useState<BookingSource>("phone");
  const [problem, setProblem] = useState<string | null>(null);

  const activeVisitTypes = visitTypes.filter((visitType) => visitType.isActive);
  const isSetUp = activeVisitTypes.length > 0 && clinics.length > 0;
  if (!isSetUp) {
    return (
      <Alert>
        <AlertTitle>Bookings need a place and a visit</AlertTitle>
        <AlertDescription>
          Add them in <Link href="/setup">Setup</Link> first.
        </AlertDescription>
      </Alert>
    );
  }

  const nextFiveMinutes = Math.ceil(now / FIVE_MINUTES_MS) * FIVE_MINUTES_MS;
  const suggestedTime =
    day === getDay(now) ? getTimeOfDay(nextFiveMinutes) : "09:00";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const bookingDay = getText(form, "day");

    const result = addBooking({
      knownPatientId: getInteger(form, "patient"),
      name: getText(form, "name", 80),
      phone: getText(form, "phone"),
      source,
      visitTypeId: getInteger(form, "visit-type"),
      clinicId: getInteger(form, "clinic"),
      day: bookingDay,
      timeOfDay: getText(form, "time"),
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onAdded(bookingDay);
    }
  }

  function handleSourceChange(pressedValues: string[]) {
    // Pressing the selected option again would leave nothing selected.
    const [pressedValue] = pressedValues;
    if (pressedValue === "phone" || pressedValue === "walk_in") {
      setSource(pressedValue);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <PatientPicker />
        <FieldSet className="gap-2">
          <FieldLegend id="booking-source" variant="label">
            How they booked
          </FieldLegend>
          <ToggleGroup
            aria-labelledby="booking-source"
            variant="outline"
            spacing={0}
            className="w-full"
            value={[source]}
            onValueChange={handleSourceChange}
          >
            <ToggleGroupItem value="phone" className="flex-1">
              Phone
            </ToggleGroupItem>
            <ToggleGroupItem value="walk_in" className="flex-1">
              Walk-in
            </ToggleGroupItem>
          </ToggleGroup>
        </FieldSet>
        <Field>
          <FieldLabel htmlFor="booking-visit">Visit</FieldLabel>
          <NativeSelect id="booking-visit" name="visit-type" className="w-full">
            {activeVisitTypes.map((visitType) => (
              <NativeSelectOption key={visitType.id} value={visitType.id}>
                {visitType.name}, {visitType.minutes} min
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="booking-day">Date</FieldLabel>
            <Input
              id="booking-day"
              name="day"
              type="date"
              required
              defaultValue={day}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="booking-time">Time</FieldLabel>
            <Input
              id="booking-time"
              name="time"
              type="time"
              step={300}
              required
              defaultValue={suggestedTime}
            />
          </Field>
        </div>
        {clinics.length > 1 ? (
          <Field>
            <FieldLabel htmlFor="booking-clinic">Place</FieldLabel>
            <NativeSelect id="booking-clinic" name="clinic" className="w-full">
              {clinics.map((clinic) => (
                <NativeSelectOption key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        ) : (
          <input type="hidden" name="clinic" value={clinics[0].id} />
        )}
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Add booking
        </Button>
      </FieldGroup>
    </form>
  );
}
