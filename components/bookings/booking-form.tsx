"use client";

import Link from "next/link";
import { type FormEvent, type ReactNode, useState } from "react";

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
import { toast } from "@/components/ui/toast";
import { type BookingDetails, unblockTime } from "@/lib/diary/bookings";
import { useNow } from "@/lib/diary/clock";
import { getInteger } from "@/lib/diary/form";
import {
  getSessions,
  findNearestSession,
  getBreaksDuring,
  getTimeOffDuring,
  type Session,
} from "@/lib/diary/schedule";
import { useDiary } from "@/lib/diary/store";
import {
  addMinutes,
  getDay,
  getTimeOfDay,
  HOUR_MS,
  isDay,
  isTimeOfDay,
  MINUTE_MS,
  toMinutes,
  toTime,
} from "@/lib/diary/time";
import type {
  ActionResult,
  Appointment,
  BookingSource,
  Diary,
  VisitType,
} from "@/lib/diary/types";
import { getVisits, type Visit } from "@/lib/diary/visits";

import { UnavailableTime } from "./unavailable-time";

const FIVE_MINUTES_MS = 5 * MINUTE_MS;
const USUAL_LENGTH_IN_MINUTES = 20;
// With a longer gap than this, nobody needs a reminder to travel.
const LONGEST_TRAVEL_GAP_MS = 2 * HOUR_MS;

type BookingFormProps = {
  day: string;
  /** The location to start with. Null to suggest one. */
  clinicId: number | null;
  /** The booking to edit. Null to add one. */
  booking: Appointment | null;
  submitLabel: string;
  onSave: (form: FormData, details: BookingDetails) => ActionResult;
  /** Who the booking is for. */
  children: ReactNode;
};

export function BookingForm({
  day: firstDay,
  clinicId: firstClinicId,
  booking,
  submitLabel,
  onSave,
  children,
}: BookingFormProps) {
  const currentDiary = useDiary();
  // Set once the booking is saved. The form is still on the screen while it
  // closes, and its hints must not react to the booking it has just added.
  const [diaryBeforeSaving, setDiaryBeforeSaving] = useState<Diary | null>(
    null,
  );
  const diary = diaryBeforeSaving ?? currentDiary;
  const now = useNow();
  const today = getDay(now);
  // The calendar can be open on a past date, which cannot be booked any more.
  const [day, setDay] = useState(firstDay < today ? today : firstDay);
  const [start, setStart] = useState(() =>
    booking
      ? getTimeOfDay(booking.startsAt)
      : suggestTime(getSessions(diary, day), day, now),
  );
  const [end, setEnd] = useState(() =>
    booking
      ? getTimeOfDay(booking.endsAt)
      : addMinutes(start, USUAL_LENGTH_IN_MINUTES),
  );
  // Null until the doctor picks one, so that it follows the date and time.
  const [pickedClinicId, setPickedClinicId] = useState(firstClinicId);
  const [source, setSource] = useState<BookingSource>(
    booking ? booking.source : "phone",
  );
  // A removed visit stays in the list while this booking still uses it.
  const visitTypeOptions = diary.visitTypes.filter(
    (visitType) =>
      visitType.isActive ||
      (booking !== null && visitType.id === booking.visitTypeId),
  );
  const [visitTypeId, setVisitTypeId] = useState(() => {
    if (booking) return booking.visitTypeId;
    return visitTypeOptions.length > 0 ? visitTypeOptions[0].id : null;
  });
  // Kept as text, because the field is empty while the doctor is retyping it.
  const [fee, setFee] = useState(() => {
    if (booking) return toFeeText(booking.feeInRupees);
    return getUsualFee(visitTypeOptions, visitTypeId);
  });
  const [problem, setProblem] = useState<string | null>(null);

  // A removed location stays in the list while this booking still uses it.
  const clinicOptions = diary.clinics.filter(
    (clinic) =>
      clinic.isActive || (booking !== null && clinic.id === booking.clinicId),
  );
  if (clinicOptions.length === 0) {
    return (
      <Alert>
        <AlertTitle>Bookings need a location</AlertTitle>
        <AlertDescription>
          Add one in <Link href="/setup">Setup</Link> first.
        </AlertDescription>
      </Alert>
    );
  }

  // The date and times are empty while the doctor is still typing them.
  const hasTime = isDay(day) && isTimeOfDay(start);
  const startsAt = hasTime ? toTime(day, start) : now;
  const hasEnd = hasTime && isTimeOfDay(end) && end > start;
  const endsAt = hasEnd ? toTime(day, end) : startsAt;
  const sessions = hasTime ? getSessions(diary, day) : [];
  // A booking can keep the time it has, even if a break was added there later.
  const isTimeUnchanged =
    booking !== null &&
    booking.startsAt === startsAt &&
    booking.endsAt === endsAt;
  const needsFreeTime = hasTime && !isTimeUnchanged;
  const breaksDuringVisit = needsFreeTime
    ? getBreaksDuring(sessions, day, startsAt, endsAt)
    : [];
  const timeOffDuringVisit = needsFreeTime
    ? getTimeOffDuring(diary.timeOff, startsAt, endsAt)
    : [];
  const visitsThatDay = hasTime
    ? getVisits(diary, day, 1).filter(
        (visit) => booking === null || visit.appointment.id !== booking.id,
      )
    : [];
  const previousVisit = visitsThatDay.findLast(
    (visit) => visit.appointment.startsAt <= startsAt,
  );
  const nextVisit = visitsThatDay.find(
    (visit) => visit.appointment.startsAt > startsAt,
  );

  // A consultation in the morning says nothing about where the evening starts.
  const session = findNearestSession(sessions, start);
  const stretchStartsAt = session ? toTime(day, session.start) : 0;
  const followsPreviousVisit =
    previousVisit !== undefined &&
    previousVisit.clinic.isActive &&
    previousVisit.appointment.startsAt >= stretchStartsAt;
  const usualClinic = session ? session.clinic : clinicOptions[0];
  const suggestedClinic = followsPreviousVisit
    ? previousVisit.clinic
    : usualClinic;
  const clinicId = pickedClinicId ?? suggestedClinic.id;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave(form, {
      source,
      visitTypeId,
      feeInRupees: getInteger(form, "fee"),
      clinicId,
      day,
      start,
      end,
    });
    setProblem(result.problem);
    if (result.problem === null) {
      setDiaryBeforeSaving(diary);
    }
  }

  // Each visit has its own usual fee, so a new visit starts from that again.
  function handleVisitTypeChange(newVisitTypeId: number) {
    setVisitTypeId(newVisitTypeId);
    setFee(getUsualFee(visitTypeOptions, newVisitTypeId));
    setProblem(null);
  }

  function handleFeeChange(newFee: string) {
    setFee(newFee);
    setProblem(null);
  }

  // An old problem would contradict what the form now says about the time.
  function handleDayChange(newDay: string) {
    setDay(newDay);
    setProblem(null);
  }

  function handleStartChange(newStart: string) {
    setStart(newStart);
    setProblem(null);

    // Moving the start moves the whole booking, so its length stays the same.
    if (isTimeOfDay(newStart)) {
      const length = hasEnd
        ? toMinutes(end) - toMinutes(start)
        : USUAL_LENGTH_IN_MINUTES;
      setEnd(addMinutes(newStart, length));
    }
  }

  function handleEndChange(newEnd: string) {
    setEnd(newEnd);
    setProblem(null);
  }

  function handleUnblock(timeOffId: number) {
    unblockTime(timeOffId);
    setProblem(null);
    toast.add({ title: "Blocked time removed", type: "success" });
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
        {children}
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
        {visitTypeOptions.length > 0 ? (
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <Field>
              <FieldLabel htmlFor="booking-visit">Visit</FieldLabel>
              <NativeSelect
                id="booking-visit"
                className="w-full"
                required
                value={visitTypeId ?? ""}
                onChange={(event) =>
                  handleVisitTypeChange(Number(event.target.value))
                }
              >
                {visitTypeId === null ? (
                  <NativeSelectOption value="" disabled>
                    Choose a visit
                  </NativeSelectOption>
                ) : null}
                {visitTypeOptions.map((visitType) => (
                  <NativeSelectOption key={visitType.id} value={visitType.id}>
                    {visitType.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="booking-fee">Fee, Rs</FieldLabel>
              <Input
                id="booking-fee"
                name="fee"
                type="number"
                min={0}
                required
                value={fee}
                onChange={(event) => handleFeeChange(event.target.value)}
              />
            </Field>
          </div>
        ) : (
          <Field>
            <FieldLabel htmlFor="booking-fee">Fee, Rs</FieldLabel>
            <Input
              id="booking-fee"
              name="fee"
              type="number"
              min={0}
              aria-describedby="booking-fee-hint"
              value={fee}
              onChange={(event) => handleFeeChange(event.target.value)}
            />
            <FieldDescription id="booking-fee-hint">
              You can leave it empty until you know it.
            </FieldDescription>
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="booking-day">Date</FieldLabel>
          <Input
            id="booking-day"
            name="day"
            type="date"
            min={today}
            required
            value={day}
            onChange={(event) => handleDayChange(event.target.value)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="booking-start">Start time</FieldLabel>
            <Input
              id="booking-start"
              name="start"
              type="time"
              step={300}
              required
              value={start}
              onChange={(event) => handleStartChange(event.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="booking-end">End time</FieldLabel>
            <Input
              id="booking-end"
              name="end"
              type="time"
              step={300}
              required
              value={end}
              onChange={(event) => handleEndChange(event.target.value)}
            />
          </Field>
        </div>
        <UnavailableTime
          breaks={breaksDuringVisit}
          timeOff={timeOffDuringVisit}
          onUnblock={handleUnblock}
        />
        {clinicOptions.length > 1 ? (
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
              {clinicOptions.map((clinic) => (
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
          {submitLabel}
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

function toFeeText(feeInRupees: number | null): string {
  return feeInRupees === null ? "" : String(feeInRupees);
}

/** The fee from Setup, or empty when no visit is chosen. */
function getUsualFee(
  visitTypes: VisitType[],
  visitTypeId: number | null,
): string {
  const visitType = visitTypes.find(
    (candidate) => candidate.id === visitTypeId,
  );
  return visitType ? toFeeText(visitType.feeInRupees) : "";
}

/** The next five minutes today, or the start of work on another day. */
function suggestTime(sessions: Session[], day: string, now: number): string {
  if (day === getDay(now)) {
    const nextFiveMinutes = Math.ceil(now / FIVE_MINUTES_MS) * FIVE_MINUTES_MS;
    return getTimeOfDay(nextFiveMinutes);
  }

  return sessions.length > 0 ? sessions[0].start : "09:00";
}
