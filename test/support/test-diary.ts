import { vi } from "vitest";

import { updateDiary } from "@/lib/diary/store";
import type {
  Appointment,
  Consultation,
  Diary,
  Patient,
} from "@/lib/diary/types";

/** A Wednesday. */
export const TODAY = "2026-03-11";

/** The point in time of a day and time in Mauritius. */
export function at(day: string, timeOfDay: string): number {
  return Date.parse(`${day}T${timeOfDay}:00+04:00`);
}

/** Only the date is fake, so that waiting for the screen still works. */
export function setNow(day: string, timeOfDay: string) {
  vi.useFakeTimers({ toFake: ["Date"], now: at(day, timeOfDay) });
}

export const ANNA: Patient = {
  id: 1,
  name: "Anna Bell",
  phone: "+23057123456",
  language: "en",
  dateOfBirth: "1984-05-14",
  allergies: "Penicillin",
  conditions: "Asthma",
  medicines: "",
};
export const BEN: Patient = {
  id: 2,
  name: "Ben Carter",
  phone: "",
  language: "en",
  dateOfBirth: "",
  allergies: null,
  conditions: "",
  medicines: "",
};
export const CHLOE: Patient = {
  id: 3,
  name: "Chloé Durand",
  phone: "+23058765432",
  language: "fr",
  dateOfBirth: "2020-10-23",
  allergies: "",
  conditions: "",
  medicines: "",
};

export const NORTH_ID = 11;
export const SOUTH_ID = 12;
export const CONSULTATION_TYPE_ID = 21;
export const FOLLOW_UP_TYPE_ID = 22;

/** For Anna at 10:30 to 10:50 today, in the north. */
export function createAppointment(
  changes: Partial<Appointment> = {},
): Appointment {
  return {
    id: 101,
    locationId: NORTH_ID,
    visitTypeId: CONSULTATION_TYPE_ID,
    feeInRupees: 700,
    patientId: ANNA.id,
    startsAt: at(TODAY, "10:30"),
    endsAt: at(TODAY, "10:50"),
    status: "booked",
    ...changes,
  };
}

/** What was written about the booking from createAppointment. */
export function createConsultation(
  changes: Partial<Consultation> = {},
): Consultation {
  return {
    id: 201,
    patientId: ANNA.id,
    appointmentId: 101,
    createdAt: at(TODAY, "10:30"),
    issue: "Cough",
    diagnosis: "Cold",
    medication: "",
    ...changes,
  };
}

/**
 * Two locations, two kinds of visit and three patients, without bookings. Work
 * is from 09:00 to 17:00 on Monday to Friday, with lunch at 12:00.
 */
export function createTestDiary(changes: Partial<Diary> = {}): Diary {
  const weekdays = [1, 2, 3, 4, 5];

  return {
    doctor: {
      name: "Dr Test",
      specialty: "General practitioner",
      councilNumber: "T-1",
    },
    locations: [
      {
        id: NORTH_ID,
        name: "North Clinic",
        shortName: "NC",
        address: "1 North Road",
        area: "Triolet",
        phone: "",
        isActive: true,
      },
      {
        id: SOUTH_ID,
        name: "South Clinic",
        shortName: "SC",
        address: "2 South Road",
        area: "Mahebourg",
        phone: "",
        isActive: true,
      },
    ],
    workingHours: weekdays.map((weekday) => ({
      id: 30 + weekday,
      locationId: NORTH_ID,
      weekday,
      start: "09:00",
      end: "17:00",
      breaks: [{ start: "12:00", end: "13:00", note: "Lunch" }],
    })),
    visitTypes: [
      {
        id: CONSULTATION_TYPE_ID,
        name: "Consultation",
        feeInRupees: 700,
        isActive: true,
      },
      {
        id: FOLLOW_UP_TYPE_ID,
        name: "Follow-up",
        feeInRupees: 500,
        isActive: true,
      },
    ],
    timeOff: [],
    patients: [ANNA, BEN, CHLOE],
    appointments: [],
    consultations: [],
    nextId: 1000,
    ...changes,
  };
}

/** Replaces the whole diary, so nothing is left from the test before. */
export function startDiary(changes: Partial<Diary> = {}) {
  updateDiary(createTestDiary(changes));
}
