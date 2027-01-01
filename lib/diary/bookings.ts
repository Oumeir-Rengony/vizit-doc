import { findFeeProblem } from "./fee";
import { findSameName } from "./patient-names";
import { cleanPhone } from "./phone";
import {
  describeBreaks,
  getBreaksDuring,
  getSessions,
  getTimeOffDuring,
} from "./schedule";
import { canEditBooking, getAllowedChanges, getVisitTiming } from "./status";
import { getDiary, updateDiary } from "./store";
import { getDay, isDay, isTimeOfDay, toTime } from "./time";
import type {
  ActionResult,
  Appointment,
  AppointmentStatus,
  Patient,
  TimeOff,
} from "./types";

/** The parts of a booking that can still change later. */
export type BookingDetails = {
  /** Null when Setup has no visits to choose from. */
  visitTypeId: number | null;
  /** Null when it is not known yet. Only possible without a visit. */
  feeInRupees: number | null;
  locationId: number | null;
  day: string;
  start: string;
  end: string;
};

export type NewBooking = BookingDetails & {
  /** Set when the doctor picked someone who already has a record. */
  knownPatientId: number | null;
  name: string;
  phone: string;
  /** True when the doctor said that this is not the patient with that name. */
  isSomeoneElse: boolean;
};

const PROBLEMS = {
  fields: "Fill in the name, date, start time and end time.",
  closed:
    "This booking can no longer be changed, because the patient arrived or the day is over.",
  phone: "Enter a valid mobile number, such as 5712 3456.",
  sameName:
    "You already have a patient with that name. Pick them, or say that this is someone else.",
  samePatient:
    "You already have a patient with that name and number. Pick them, or change the number.",
  past: "That date has passed. Pick today or later.",
  overlap: "That time overlaps another booking. Pick a different time.",
  blocked:
    "You blocked that time. Pick a different time, or remove the blocked time first.",
  break:
    "That time is during your break. Pick a different time, or change your weekly hours first.",
  blockOverBooking:
    "You have a booking at that time. Pick a different time, or move the booking first.",
  blockOverBlock:
    "You already blocked some of that time. Pick a different time.",
  time: "The end time must be after the start time.",
};

export function addBooking(booking: NewBooking): ActionResult {
  const diary = getDiary();
  const { day, start, end, locationId, knownPatientId, isSomeoneElse } =
    booking;

  if (!isDay(day) || !isTimeOfDay(start) || !isTimeOfDay(end)) {
    return { problem: PROBLEMS.fields };
  }
  const location = diary.locations.find(
    (candidate) => candidate.id === locationId && candidate.isActive,
  );
  if (!location) return { problem: PROBLEMS.fields };
  const feeProblem = findFeeProblem(booking);
  if (feeProblem !== null) return { problem: feeProblem };

  const phone = cleanPhone(booking.phone);
  const existingPatient = findPatient(diary.patients, booking.name, phone);
  if (knownPatientId === null) {
    const isPhoneMissing = booking.phone === "";
    if (!booking.name) return { problem: PROBLEMS.fields };
    if (!isPhoneMissing && phone === null) return { problem: PROBLEMS.phone };

    // A second record would split the history, and hide known allergies.
    const hasSameName = findSameName(diary.patients, booking.name).length > 0;
    if (existingPatient && isSomeoneElse) {
      return { problem: PROBLEMS.samePatient };
    }
    if (!existingPatient && hasSameName && !isSomeoneElse) {
      return { problem: PROBLEMS.sameName };
    }
  }

  const timeProblem = findTimeProblem(booking, diary.appointments);
  if (timeProblem !== null) return { problem: timeProblem };

  let { patients, nextId } = diary;
  let patientId = knownPatientId;
  if (patientId === null) {
    if (existingPatient) {
      patientId = existingPatient.id;
    } else {
      patientId = nextId;
      nextId += 1;
      patients = [
        ...patients,
        createPatient(patientId, booking.name, phone ?? ""),
      ];
    }
  }

  const appointment = {
    id: nextId,
    locationId: location.id,
    visitTypeId: booking.visitTypeId,
    feeInRupees: booking.feeInRupees,
    patientId,
    startsAt: toTime(day, start),
    endsAt: toTime(day, end),
    status: "booked" as const,
  };
  updateDiary({
    patients,
    appointments: [...diary.appointments, appointment],
    nextId: nextId + 1,
  });
  return { problem: null };
}

export function changeBooking(
  appointmentId: number,
  details: BookingDetails,
): ActionResult {
  const { appointments, locations } = getDiary();
  const { day, start, end, visitTypeId, feeInRupees, locationId } = details;
  const booking = appointments.find(
    (appointment) => appointment.id === appointmentId,
  );
  if (!booking) return { problem: PROBLEMS.closed };

  // The form can be a little out of date, so check again.
  const timing = getVisitTiming(booking.startsAt, Date.now());
  if (!canEditBooking(booking.status, timing)) {
    return { problem: PROBLEMS.closed };
  }

  if (!isDay(day) || !isTimeOfDay(start) || !isTimeOfDay(end)) {
    return { problem: PROBLEMS.fields };
  }
  // A booking can stay at a location that was removed after it was made.
  const location = locations.find(
    (candidate) =>
      candidate.id === locationId &&
      (candidate.isActive || candidate.id === booking.locationId),
  );
  if (!location) return { problem: PROBLEMS.fields };
  const feeProblem = findFeeProblem(details);
  if (feeProblem !== null) return { problem: feeProblem };

  const startsAt = toTime(day, start);
  const endsAt = toTime(day, end);
  // A break added later must not stop a change that leaves the time as it was.
  const isTimeChanged =
    startsAt !== booking.startsAt || endsAt !== booking.endsAt;
  if (isTimeChanged) {
    const otherAppointments = appointments.filter(
      (appointment) => appointment.id !== appointmentId,
    );
    const timeProblem = findTimeProblem(details, otherAppointments);
    if (timeProblem !== null) return { problem: timeProblem };
  }

  updateDiary({
    appointments: appointments.map((appointment) =>
      appointment.id === appointmentId
        ? {
            ...appointment,
            locationId: location.id,
            visitTypeId,
            feeInRupees,
            startsAt,
            endsAt,
          }
        : appointment,
    ),
  });
  return { problem: null };
}

function findTimeProblem(
  { day, start, end }: BookingDetails,
  otherAppointments: Appointment[],
): string | null {
  if (end <= start) return PROBLEMS.time;
  if (day < getDay(Date.now())) return PROBLEMS.past;

  const diary = getDiary();
  const startsAt = toTime(day, start);
  const endsAt = toTime(day, end);
  if (overlapsBooking(otherAppointments, startsAt, endsAt)) {
    return PROBLEMS.overlap;
  }
  if (getTimeOffDuring(diary.timeOff, startsAt, endsAt).length > 0) {
    return PROBLEMS.blocked;
  }
  const sessions = getSessions(diary, day);
  if (getBreaksDuring(sessions, day, startsAt, endsAt).length > 0) {
    return PROBLEMS.break;
  }
  return null;
}

function overlapsBooking(
  appointments: Appointment[],
  startsAt: number,
  endsAt: number,
): boolean {
  return appointments.some(
    (appointment) =>
      appointment.status !== "cancelled" &&
      appointment.startsAt < endsAt &&
      appointment.endsAt > startsAt,
  );
}

/** Families often share a phone, so a patient is a number plus a name. */
export function findPatient(
  patients: Patient[],
  name: string,
  phone: string | null,
): Patient | undefined {
  if (!phone) return undefined;

  return patients.find(
    (patient) =>
      patient.phone === phone &&
      patient.name.toLowerCase() === name.toLowerCase(),
  );
}

export function createPatient(
  id: number,
  name: string,
  phone: string,
): Patient {
  return {
    id,
    name,
    phone,
    language: "en",
    dateOfBirth: "",
    allergies: null,
    conditions: "",
    medicines: "",
  };
}

/** Returns false when the booking can no longer change to that status. */
export function changeStatus(
  appointmentId: number,
  status: AppointmentStatus,
): boolean {
  const { appointments } = getDiary();
  const booking = appointments.find(
    (appointment) => appointment.id === appointmentId,
  );
  if (!booking) return false;

  // The buttons can be a little out of date, so check the change again.
  const timing = getVisitTiming(booking.startsAt, Date.now());
  const allowedChanges = getAllowedChanges(booking.status, timing);
  if (!allowedChanges.includes(status)) return false;

  updateDiary({
    appointments: appointments.map((appointment) =>
      appointment.id === appointmentId
        ? { ...appointment, status }
        : appointment,
    ),
  });
  return true;
}

export type NewTimeOff = {
  day: string;
  start: string;
  end: string;
  reason: string;
};

export function blockTime(details: NewTimeOff): ActionResult {
  const { timeOff, nextId } = getDiary();
  const problem = findBlockProblem(details, timeOff);
  if (problem !== null) return { problem };

  const newBlock = createTimeOff(nextId, details);
  updateDiary({ timeOff: [...timeOff, newBlock], nextId: nextId + 1 });
  return { problem: null };
}

export function changeBlockedTime(
  timeOffId: number,
  details: NewTimeOff,
): ActionResult {
  const { timeOff } = getDiary();
  const otherTimeOff = timeOff.filter((block) => block.id !== timeOffId);
  const problem = findBlockProblem(details, otherTimeOff);
  if (problem !== null) return { problem };

  updateDiary({
    timeOff: timeOff.map((block) =>
      block.id === timeOffId ? createTimeOff(timeOffId, details) : block,
    ),
  });
  return { problem: null };
}

function createTimeOff(id: number, details: NewTimeOff): TimeOff {
  const { day, start, end, reason } = details;
  return {
    id,
    startsAt: toTime(day, start),
    endsAt: toTime(day, end),
    reason,
  };
}

function findBlockProblem(
  { day, start, end }: NewTimeOff,
  otherTimeOff: TimeOff[],
): string | null {
  const areTimesValid =
    isDay(day) && isTimeOfDay(start) && isTimeOfDay(end) && end > start;
  if (!areTimesValid) return PROBLEMS.time;
  if (day < getDay(Date.now())) return PROBLEMS.past;

  const startsAt = toTime(day, start);
  const endsAt = toTime(day, end);
  const { appointments } = getDiary();
  if (overlapsBooking(appointments, startsAt, endsAt)) {
    return PROBLEMS.blockOverBooking;
  }
  if (getTimeOffDuring(otherTimeOff, startsAt, endsAt).length > 0) {
    return PROBLEMS.blockOverBlock;
  }

  const sessions = getSessions(getDiary(), day);
  const breaks = getBreaksDuring(sessions, day, startsAt, endsAt);
  if (breaks.length > 0) {
    return `That time overlaps your break: ${describeBreaks(breaks)}. Pick a different time.`;
  }
  return null;
}

export function unblockTime(timeOffId: number) {
  const { timeOff } = getDiary();
  updateDiary({ timeOff: timeOff.filter((block) => block.id !== timeOffId) });
}
