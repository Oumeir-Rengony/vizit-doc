import { addDays, toTime } from "./time";
import type {
  Appointment,
  Consultation,
  Diary,
  Location,
  Patient,
  VisitType,
} from "./types";

/** A booking with the records it points to. */
export type Visit = {
  appointment: Appointment;
  patient: Patient;
  /** Null when the booking has none. */
  visitType: VisitType | null;
  location: Location;
  consultation: Consultation | null;
};

/** Every visit that starts in the given days, earliest first. */
export function getVisits(
  diary: Diary,
  firstDay: string,
  dayCount: number,
): Visit[] {
  const from = toTime(firstDay, "00:00");
  const until = toTime(addDays(firstDay, dayCount), "00:00");

  const appointments = diary.appointments.filter(
    ({ status, startsAt }) =>
      status !== "cancelled" && startsAt >= from && startsAt < until,
  );
  return toVisits(diary, appointments);
}

export function getPatientVisits(diary: Diary, patientId: number): Visit[] {
  const appointments = diary.appointments.filter(
    (appointment) =>
      appointment.patientId === patientId && appointment.status !== "cancelled",
  );
  return toVisits(diary, appointments);
}

function toVisits(diary: Diary, appointments: Appointment[]): Visit[] {
  const patientsById = new Map(
    diary.patients.map((patient) => [patient.id, patient]),
  );
  const consultationsByAppointment = new Map(
    diary.consultations.map((consultation) => [
      consultation.appointmentId,
      consultation,
    ]),
  );

  const visits: Visit[] = [];
  for (const appointment of appointments) {
    const patient = patientsById.get(appointment.patientId);
    const visitType =
      diary.visitTypes.find(
        (candidate) => candidate.id === appointment.visitTypeId,
      ) ?? null;
    const location = diary.locations.find(
      (candidate) => candidate.id === appointment.locationId,
    );
    const isVisitTypeMissing =
      appointment.visitTypeId !== null && visitType === null;
    if (!patient || !location || isVisitTypeMissing) {
      throw new Error(`Booking ${appointment.id} points to a missing record.`);
    }

    const consultation = consultationsByAppointment.get(appointment.id) ?? null;
    visits.push({ appointment, patient, visitType, location, consultation });
  }

  return visits.toSorted(
    (first, second) => first.appointment.startsAt - second.appointment.startsAt,
  );
}

export type SeenDates = {
  lastSeenAt: number | null;
  nextVisitAt: number | null;
};

const NOT_SEEN: SeenDates = { lastSeenAt: null, nextVisitAt: null };

/** When each patient was last seen and is next booked, by patient ID. */
export function getSeenDates(
  diary: Diary,
  now: number,
): Map<number, SeenDates> {
  const datesByPatient = new Map<number, SeenDates>();

  function recordLastSeen(patientId: number, seenAt: number) {
    const dates = datesByPatient.get(patientId) ?? NOT_SEEN;
    if (dates.lastSeenAt !== null && dates.lastSeenAt >= seenAt) return;
    datesByPatient.set(patientId, { ...dates, lastSeenAt: seenAt });
  }

  function recordNextVisit(patientId: number, startsAt: number) {
    const dates = datesByPatient.get(patientId) ?? NOT_SEEN;
    if (dates.nextVisitAt !== null && dates.nextVisitAt <= startsAt) return;
    datesByPatient.set(patientId, { ...dates, nextVisitAt: startsAt });
  }

  for (const { patientId, status, startsAt } of diary.appointments) {
    if (status === "arrived" || status === "completed") {
      recordLastSeen(patientId, startsAt);
    }
    if (status === "booked" && startsAt > now) {
      recordNextVisit(patientId, startsAt);
    }
  }
  for (const { patientId, appointmentId, createdAt } of diary.consultations) {
    if (appointmentId === null) {
      recordLastSeen(patientId, createdAt);
    }
  }

  return datesByPatient;
}
