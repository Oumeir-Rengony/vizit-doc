"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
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
import {
  getSessions,
  describeBreaks,
  findNearestSession,
  type Session,
} from "@/lib/diary/schedule";
import { useDiary } from "@/lib/diary/store";
import {
  getDay,
  getTimeOfDay,
  HOUR_MS,
  isDay,
  isTimeOfDay,
  MINUTE_MS,
  toTime,
} from "@/lib/diary/time";
import type { BookingSource } from "@/lib/diary/types";
import { getVisits, type Visit } from "@/lib/diary/visits";

import { PatientPicker } from "./patient-picker";

const FIVE_MINUTES_MS = 5 * MINUTE_MS;
// With a longer gap than this, nobody needs a reminder to travel.
const LONGEST_TRAVEL_GAP_MS = 2 * HOUR_MS;

type BookingFormProps = {
  day: string;
  /** The location to start with. Null to suggest one. */
  clinicId: number | null;
  /** Called with the day of the new booking. */
  onAdded: (day: string) => void;
};

export function BookingForm({
  day: firstDay,
  clinicId: firstClinicId,
  onAdded,
}: BookingFormProps) {
  const diary = useDiary();
  const now = useNow();
  const [day, setDay] = useState(firstDay);
  const [timeOfDay, setTimeOfDay] = useState(() =>
    suggestTime(getSessions(diary, firstDay), firstDay, now),
  );
  // Null until the doctor picks one, so that it follows the date and time.
  const [pickedClinicId, setPickedClinicId] = useState(firstClinicId);
  const [source, setSource] = useState<BookingSource>("phone");
  const [pickedVisitTypeId, setPickedVisitTypeId] = useState<number | null>(
    null,
  );
  const [problem, setProblem] = useState<string | null>(null);

  const activeVisitTypes = diary.visitTypes.filter(
    (visitType) => visitType.isActive,
  );
  const activeClinics = diary.clinics.filter((clinic) => clinic.isActive);
  const isSetUp = activeVisitTypes.length > 0 && activeClinics.length > 0;
  if (!isSetUp) {
    return (
      <Alert>
        <AlertTitle>Bookings need a location and a visit</AlertTitle>
        <AlertDescription>
          Add them in <Link href="/setup">Setup</Link> first.
        </AlertDescription>
      </Alert>
    );
  }

  const visitType =
    activeVisitTypes.find((candidate) => candidate.id === pickedVisitTypeId) ??
    activeVisitTypes[0];

  // The date and time are empty while the doctor is still typing them.
  const hasTime = isDay(day) && isTimeOfDay(timeOfDay);
  const startsAt = hasTime ? toTime(day, timeOfDay) : now;
  const endsAt = startsAt + visitType.minutes * MINUTE_MS;
  const sessions = hasTime ? getSessions(diary, day) : [];
  const breaksDuringVisit = sessions
    .flatMap((session) => session.breaks)
    .filter(
      (pause) =>
        startsAt < toTime(day, pause.end) && endsAt > toTime(day, pause.start),
    );
  const visitsThatDay = hasTime ? getVisits(diary, day, 1) : [];
  const previousVisit = visitsThatDay.findLast(
    (visit) => visit.appointment.startsAt <= startsAt,
  );
  const nextVisit = visitsThatDay.find(
    (visit) => visit.appointment.startsAt > startsAt,
  );

  // A consultation in the morning says nothing about where the evening starts.
  const session = findNearestSession(sessions, timeOfDay);
  const stretchStartsAt = session ? toTime(day, session.start) : 0;
  const followsPreviousVisit =
    previousVisit !== undefined &&
    previousVisit.clinic.isActive &&
    previousVisit.appointment.startsAt >= stretchStartsAt;
  const usualClinic = session ? session.clinic : activeClinics[0];
  const suggestedClinic = followsPreviousVisit
    ? previousVisit.clinic
    : usualClinic;
  const clinicId = pickedClinicId ?? suggestedClinic.id;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = addBooking({
      knownPatientId: getInteger(form, "patient"),
      name: getText(form, "name", 80),
      phone: getText(form, "phone"),
      source,
      visitTypeId: visitType.id,
      clinicId,
      day,
      timeOfDay,
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onAdded(day);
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
          <NativeSelect
            id="booking-visit"
            className="w-full"
            value={visitType.id}
            onChange={(event) =>
              setPickedVisitTypeId(Number(event.target.value))
            }
          >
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
              value={day}
              onChange={(event) => setDay(event.target.value)}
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
              value={timeOfDay}
              onChange={(event) => setTimeOfDay(event.target.value)}
            />
          </Field>
        </div>
        {breaksDuringVisit.length > 0 ? (
          <p role="status" className="rounded-lg bg-accent px-3 py-2 text-sm">
            <span className="block font-semibold">
              This is during your break
            </span>
            {describeBreaks(breaksDuringVisit)}. You can still add the booking.
          </p>
        ) : null}
        {activeClinics.length > 1 ? (
          <Field>
            <FieldLabel htmlFor="booking-clinic">Location</FieldLabel>
            <NativeSelect
              id="booking-clinic"
              aria-describedby="booking-clinic-hint"
              className="w-full"
              value={clinicId}
              onChange={(event) =>
                setPickedClinicId(Number(event.target.value))
              }
            >
              {activeClinics.map((clinic) => (
                <NativeSelectOption key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {pickedClinicId === null ? (
              <FieldDescription id="booking-clinic-hint">
                {followsPreviousVisit
                  ? "Same as the consultation before it that day."
                  : "Your usual location at that time."}
              </FieldDescription>
            ) : null}
            <TravelReminder
              clinicId={clinicId}
              startsAt={startsAt}
              endsAt={endsAt}
              previousVisit={previousVisit}
              nextVisit={nextVisit}
            />
          </Field>
        ) : null}
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Add booking
        </Button>
      </FieldGroup>
    </form>
  );
}

type TravelReminderProps = {
  clinicId: number;
  startsAt: number;
  endsAt: number;
  previousVisit: Visit | undefined;
  nextVisit: Visit | undefined;
};

/** Points out a nearby consultation somewhere else. It never stops a booking. */
function TravelReminder({
  clinicId,
  startsAt,
  endsAt,
  previousVisit,
  nextVisit,
}: TravelReminderProps) {
  const reminders: string[] = [];

  if (previousVisit && previousVisit.clinic.id !== clinicId) {
    const previousEnd = previousVisit.appointment.endsAt;
    if (startsAt - previousEnd <= LONGEST_TRAVEL_GAP_MS) {
      reminders.push(
        `Your previous consultation ends at ${getTimeOfDay(previousEnd)} at ${previousVisit.clinic.name}.`,
      );
    }
  }
  if (nextVisit && nextVisit.clinic.id !== clinicId) {
    const nextStart = nextVisit.appointment.startsAt;
    if (nextStart - endsAt <= LONGEST_TRAVEL_GAP_MS) {
      reminders.push(
        `Your next consultation starts at ${getTimeOfDay(nextStart)} at ${nextVisit.clinic.name}.`,
      );
    }
  }

  return (
    <div aria-live="polite">
      {reminders.length > 0 ? (
        <div className="rounded-lg bg-accent px-3 py-2 text-sm">
          <p className="font-semibold">Leave time to travel</p>
          {reminders.map((reminder) => (
            <p key={reminder}>{reminder}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The next five minutes today, or the start of work on another day. */
function suggestTime(sessions: Session[], day: string, now: number): string {
  if (day === getDay(now)) {
    const nextFiveMinutes = Math.ceil(now / FIVE_MINUTES_MS) * FIVE_MINUTES_MS;
    return getTimeOfDay(nextFiveMinutes);
  }

  return sessions.length > 0 ? sessions[0].start : "09:00";
}
