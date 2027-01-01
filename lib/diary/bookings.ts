import { cleanPhone } from "./phone";
import { getAllowedChanges, getVisitTiming } from "./status";
import { getDiary, updateDiary } from "./store";
import { getDay, isDay, isTimeOfDay, MINUTE_MS, toTime } from "./time";
import type {
  ActionResult,
  AppointmentStatus,
  BookingSource,
  Patient,
} from "./types";

export type NewBooking = {
  /** Set when the doctor picked someone who already has a record. */
  knownPatientId: number | null;
  name: string;
  phone: string;
  source: BookingSource;
  visitTypeId: number | null;
  clinicId: number | null;
  day: string;
  timeOfDay: string;
};

const PROBLEMS = {
  fields: "Fill in the name, date, time and visit.",
  phone: "Enter a valid mobile number, such as 5712 3456.",
  past: "That date has passed. Pick today or later.",
  overlap:
    "That time overlaps another booking or blocked time. Pick a different time.",
  time: "The end time must be after the start time.",
};

export function addBooking(booking: NewBooking): ActionResult {
  const diary = getDiary();
  const { day, timeOfDay, source, clinicId, knownPatientId } = booking;
  const visitType = diary.visitTypes.find(
    (candidate) => candidate.id === booking.visitTypeId && candidate.isActive,
  );

  if (!isDay(day) || !isTimeOfDay(timeOfDay)) {
    return { problem: PROBLEMS.fields };
  }
  const clinic = diary.clinics.find(
    (candidate) => candidate.id === clinicId && candidate.isActive,
  );
  if (!visitType || !clinic) return { problem: PROBLEMS.fields };

  const phone = cleanPhone(booking.phone);
  if (knownPatientId === null) {
    const isPhoneMissing = booking.phone === "";
    if (!booking.name) return { problem: PROBLEMS.fields };
    if (isPhoneMissing && source === "phone")
      return { problem: PROBLEMS.phone };
    if (!isPhoneMissing && phone === null) return { problem: PROBLEMS.phone };
  }

  if (day < getDay(Date.now())) return { problem: PROBLEMS.past };

  const startsAt = toTime(day, timeOfDay);
  const endsAt = startsAt + visitType.minutes * MINUTE_MS;
  if (isTimeTaken(startsAt, endsAt)) return { problem: PROBLEMS.overlap };

  let { patients, nextId } = diary;
  let patientId = knownPatientId;
  if (patientId === null) {
    const existingPatient = findPatient(patients, booking.name, phone);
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
    clinicId: clinic.id,
    visitTypeId: visitType.id,
    patientId,
    startsAt,
    endsAt,
    status: "booked" as const,
    source,
  };
  updateDiary({
    patients,
    appointments: [...diary.appointments, appointment],
    nextId: nextId + 1,
  });
  return { problem: null };
}

function isTimeTaken(startsAt: number, endsAt: number): boolean {
  const { appointments, timeOff } = getDiary();

  const overlapsBooking = appointments.some(
    (appointment) =>
      appointment.status !== "cancelled" &&
      appointment.startsAt < endsAt &&
      appointment.endsAt > startsAt,
  );
  // A visit may run into blocked time, but it cannot start in it.
  const startsInBlockedTime = timeOff.some(
    (block) => block.startsAt <= startsAt && block.endsAt > startsAt,
  );
  return overlapsBooking || startsInBlockedTime;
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

export function changeStatus(appointmentId: number, status: AppointmentStatus) {
  const { appointments } = getDiary();
  const now = Date.now();

  const updatedAppointments = appointments.map((appointment) => {
    if (appointment.id !== appointmentId) return appointment;

    // The buttons can be a little out of date, so check the change again.
    const timing = getVisitTiming(appointment.startsAt, now);
    const allowedChanges = getAllowedChanges(appointment.status, timing);
    if (!allowedChanges.includes(status)) return appointment;

    return { ...appointment, status };
  });

  updateDiary({ appointments: updatedAppointments });
}

/** Moves a booking to another location. The time stays the same. */
export function changeBookingClinic(appointmentId: number, clinicId: number) {
  const { appointments } = getDiary();
  updateDiary({
    appointments: appointments.map((appointment) =>
      appointment.id === appointmentId
        ? { ...appointment, clinicId }
        : appointment,
    ),
  });
}

export type NewTimeOff = {
  day: string;
  start: string;
  end: string;
  reason: string;
};

export function blockTime({
  day,
  start,
  end,
  reason,
}: NewTimeOff): ActionResult {
  const areTimesValid =
    isDay(day) && isTimeOfDay(start) && isTimeOfDay(end) && end > start;
  if (!areTimesValid) return { problem: PROBLEMS.time };

  const { timeOff, nextId } = getDiary();
  const startsAt = toTime(day, start);
  const endsAt = toTime(day, end);
  updateDiary({
    timeOff: [...timeOff, { id: nextId, startsAt, endsAt, reason }],
    nextId: nextId + 1,
  });
  return { problem: null };
}

export function unblockTime(timeOffId: number) {
  const { timeOff } = getDiary();
  updateDiary({ timeOff: timeOff.filter((block) => block.id !== timeOffId) });
}
