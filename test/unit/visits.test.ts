import { describe, expect, it } from "vitest";

import { getPatientVisits, getSeenDates, getVisits } from "@/lib/diary/visits";

import {
  ANNA,
  at,
  BEN,
  CHLOE,
  createAppointment,
  createConsultation,
  createTestDiary,
  TODAY,
} from "../support/test-diary";

describe("getVisits", () => {
  const diary = createTestDiary({
    appointments: [
      createAppointment({ id: 1, startsAt: at("2026-03-12", "00:00") }),
      createAppointment({ id: 2, startsAt: at(TODAY, "23:55") }),
      createAppointment({ id: 3, startsAt: at(TODAY, "00:00") }),
      createAppointment({ id: 4, startsAt: at("2026-03-10", "23:55") }),
      createAppointment({ id: 5, status: "cancelled" }),
    ],
    consultations: [createConsultation({ appointmentId: 2 })],
  });

  function getIds(firstDay: string, dayCount: number): number[] {
    const visits = getVisits(diary, firstDay, dayCount);
    return visits.map((visit) => visit.appointment.id);
  }

  it("gives the visits of those days, earliest first, without cancelled ones", () => {
    expect(getIds(TODAY, 1)).toEqual([3, 2]);
    expect(getIds("2026-03-10", 3)).toEqual([4, 3, 2, 1]);
  });

  it("joins each visit with its records", () => {
    const [firstVisit, secondVisit] = getVisits(diary, TODAY, 1);

    expect(firstVisit.patient.name).toBe("Anna Bell");
    expect(firstVisit.location.name).toBe("North Clinic");
    expect(firstVisit.visitType?.name).toBe("Consultation");
    expect(firstVisit.consultation).toBeNull();
    expect(secondVisit.consultation?.issue).toBe("Cough");
  });

  it("allows a booking without a visit type", () => {
    const appointments = [createAppointment({ visitTypeId: null })];
    const [visit] = getVisits(createTestDiary({ appointments }), TODAY, 1);
    expect(visit.visitType).toBeNull();
  });

  it("reports a booking that points to a missing record", () => {
    const appointments = [createAppointment({ patientId: 999 })];
    const brokenDiary = createTestDiary({ appointments });
    expect(() => getVisits(brokenDiary, TODAY, 1)).toThrow("Booking 101");
  });
});

describe("getPatientVisits", () => {
  it("leaves out other patients and cancelled bookings", () => {
    const diary = createTestDiary({
      appointments: [
        createAppointment({ id: 1 }),
        createAppointment({ id: 2, patientId: BEN.id }),
        createAppointment({ id: 3, status: "cancelled" }),
      ],
    });
    const visits = getPatientVisits(diary, ANNA.id);
    expect(visits.map((visit) => visit.appointment.id)).toEqual([1]);
  });
});

describe("getSeenDates", () => {
  const now = at(TODAY, "10:00");

  it("finds the latest visit that happened and the first one to come", () => {
    const diary = createTestDiary({
      appointments: [
        createAppointment({
          id: 1,
          status: "completed",
          startsAt: at("2026-03-02", "09:00"),
        }),
        createAppointment({
          id: 2,
          status: "completed",
          startsAt: at("2026-03-05", "09:00"),
        }),
        createAppointment({
          id: 3,
          status: "no_show",
          startsAt: at("2026-03-09", "09:00"),
        }),
        createAppointment({ id: 4, startsAt: at("2026-03-20", "09:00") }),
        createAppointment({ id: 5, startsAt: at("2026-03-13", "09:00") }),
        createAppointment({
          id: 6,
          status: "cancelled",
          startsAt: at("2026-03-12", "09:00"),
        }),
      ],
    });

    expect(getSeenDates(diary, now).get(ANNA.id)).toEqual({
      lastSeenAt: at("2026-03-05", "09:00"),
      nextVisitAt: at("2026-03-13", "09:00"),
    });
  });

  it("counts a consultation without a booking", () => {
    const createdAt = at("2026-03-03", "11:00");
    const diary = createTestDiary({
      consultations: [
        createConsultation({
          patientId: BEN.id,
          appointmentId: null,
          createdAt,
        }),
      ],
    });

    const seenDates = getSeenDates(diary, now);
    expect(seenDates.get(BEN.id)).toEqual({
      lastSeenAt: createdAt,
      nextVisitAt: null,
    });
    expect(seenDates.has(CHLOE.id)).toBe(false);
  });
});
