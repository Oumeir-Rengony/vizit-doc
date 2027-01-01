import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  addBooking,
  blockTime,
  changeBlockedTime,
  changeBooking,
  changeStatus,
  type NewBooking,
  unblockTime,
} from "@/lib/diary/bookings";
import { getDiary } from "@/lib/diary/store";

import {
  ANNA,
  at,
  CONSULTATION_TYPE_ID,
  createAppointment,
  createTestDiary,
  FOLLOW_UP_TYPE_ID,
  NORTH_ID,
  setNow,
  SOUTH_ID,
  startDiary,
  TODAY,
} from "../support/test-diary";

const TOMORROW = "2026-03-12";

const NEW_BOOKING: NewBooking = {
  visitTypeId: CONSULTATION_TYPE_ID,
  feeInRupees: 700,
  locationId: NORTH_ID,
  day: TODAY,
  start: "11:00",
  end: "11:20",
  knownPatientId: null,
  name: "Dina Evans",
  phone: "",
  isSomeoneElse: false,
};

beforeEach(() => {
  setNow(TODAY, "10:00");
  startDiary();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("addBooking", () => {
  it("adds the booking and a record for a new patient", () => {
    const result = addBooking({ ...NEW_BOOKING, phone: "5999 1234" });

    expect(result.problem).toBeNull();
    const { appointments, patients } = getDiary();
    const patient = patients.at(-1);
    expect(patient).toMatchObject({
      name: "Dina Evans",
      phone: "+23059991234",
      allergies: null,
    });
    expect(appointments).toEqual([
      {
        id: expect.any(Number),
        locationId: NORTH_ID,
        visitTypeId: CONSULTATION_TYPE_ID,
        feeInRupees: 700,
        patientId: patient?.id,
        startsAt: at(TODAY, "11:00"),
        endsAt: at(TODAY, "11:20"),
        status: "booked",
      },
    ]);
    expect(appointments[0].id).not.toBe(patient?.id);
  });

  it("uses the record of a patient who was picked", () => {
    addBooking({ ...NEW_BOOKING, knownPatientId: ANNA.id, name: "" });

    expect(getDiary().patients).toHaveLength(3);
    expect(getDiary().appointments[0].patientId).toBe(ANNA.id);
  });

  it("recognises a patient by name and number", () => {
    addBooking({ ...NEW_BOOKING, name: "anna bell", phone: "57123456" });

    expect(getDiary().patients).toHaveLength(3);
    expect(getDiary().appointments[0].patientId).toBe(ANNA.id);
  });

  it("keeps people apart who share a phone", () => {
    addBooking({ ...NEW_BOOKING, name: "Adam Bell", phone: "57123456" });
    expect(getDiary().patients).toHaveLength(4);
  });

  it("asks before adding a second patient with the same name", () => {
    const sameName = { ...NEW_BOOKING, name: "ben  carter." };

    const unanswered = addBooking(sameName);
    expect(unanswered.problem).toContain(
      "already have a patient with that name",
    );
    expect(getDiary().patients).toHaveLength(3);

    const answered = addBooking({ ...sameName, isSomeoneElse: true });
    expect(answered.problem).toBeNull();
    expect(getDiary().patients).toHaveLength(4);
  });

  it("refuses someone else with the same name and number", () => {
    const result = addBooking({
      ...NEW_BOOKING,
      name: "Anna Bell",
      phone: "57123456",
      isSomeoneElse: true,
    });
    expect(result.problem).toContain("that name and number");
    expect(getDiary().patients).toHaveLength(3);
  });

  it.each<[string, Partial<NewBooking>, string]>([
    ["no name", { name: "" }, "Fill in the name"],
    ["no date", { day: "" }, "Fill in the name"],
    ["a half-typed time", { start: "11" }, "Fill in the name"],
    ["an unknown location", { locationId: 999 }, "Fill in the name"],
    ["no location", { locationId: null }, "Fill in the name"],
    ["a bad number", { phone: "123" }, "Enter a valid mobile number"],
    ["no fee", { feeInRupees: null }, "Enter the fee"],
    ["an end before the start", { end: "10:40" }, "The end time must be after"],
    ["an end at the start", { end: "11:00" }, "The end time must be after"],
    ["a past date", { day: "2026-03-10" }, "That date has passed"],
    [
      "a time during a break",
      { start: "11:50", end: "12:10" },
      "That time is during your break",
    ],
  ])("refuses %s", (_case, changes, problem) => {
    const result = addBooking({ ...NEW_BOOKING, ...changes });

    expect(result.problem).toContain(problem);
    expect(getDiary()).toEqual(createTestDiary());
  });

  it("refuses a removed location", () => {
    const { locations } = createTestDiary();
    startDiary({
      locations: locations.map((location) => ({
        ...location,
        isActive: false,
      })),
    });
    expect(addBooking(NEW_BOOKING).problem).toContain("Fill in");
  });

  it("refuses a time that overlaps another booking, at any location", () => {
    startDiary({ appointments: [createAppointment()] });
    const overlapping = {
      ...NEW_BOOKING,
      locationId: SOUTH_ID,
      start: "10:40",
      end: "11:00",
    };
    expect(addBooking(overlapping).problem).toContain(
      "overlaps another booking",
    );
  });

  it("allows a booking right after another, and over a cancelled one", () => {
    startDiary({
      appointments: [
        createAppointment(),
        createAppointment({
          id: 102,
          startsAt: at(TODAY, "10:50"),
          endsAt: at(TODAY, "11:10"),
          status: "cancelled",
        }),
      ],
    });
    const directlyAfter = { ...NEW_BOOKING, start: "10:50", end: "11:10" };
    expect(addBooking(directlyAfter).problem).toBeNull();
  });

  it("allows a booking that ends when the next one starts", () => {
    startDiary({ appointments: [createAppointment()] });
    const directlyBefore = { ...NEW_BOOKING, start: "10:10", end: "10:30" };
    expect(addBooking(directlyBefore).problem).toBeNull();
  });

  it("refuses blocked time", () => {
    blockTime({ day: TODAY, start: "11:00", end: "11:30", reason: "" });
    expect(addBooking(NEW_BOOKING).problem).toContain("You blocked that time");
  });
});

describe("changeBooking", () => {
  const SAME_DETAILS = {
    visitTypeId: CONSULTATION_TYPE_ID,
    feeInRupees: 700,
    locationId: NORTH_ID,
    day: TODAY,
    start: "10:30",
    end: "10:50",
  };

  it("changes the details and keeps the patient", () => {
    startDiary({ appointments: [createAppointment()] });

    const result = changeBooking(101, {
      visitTypeId: FOLLOW_UP_TYPE_ID,
      feeInRupees: 450,
      locationId: SOUTH_ID,
      day: TOMORROW,
      start: "14:00",
      end: "14:15",
    });

    expect(result.problem).toBeNull();
    expect(getDiary().appointments).toEqual([
      {
        id: 101,
        patientId: ANNA.id,
        status: "booked",
        visitTypeId: FOLLOW_UP_TYPE_ID,
        feeInRupees: 450,
        locationId: SOUTH_ID,
        startsAt: at(TOMORROW, "14:00"),
        endsAt: at(TOMORROW, "14:15"),
      },
    ]);
  });

  it("does not overlap itself, but does overlap others", () => {
    startDiary({
      appointments: [
        createAppointment(),
        createAppointment({
          id: 102,
          startsAt: at(TODAY, "11:00"),
          endsAt: at(TODAY, "11:20"),
        }),
      ],
    });

    const overOther = { ...SAME_DETAILS, start: "10:45", end: "11:05" };
    expect(changeBooking(101, overOther).problem).toContain("overlaps");
    const overItself = { ...SAME_DETAILS, start: "10:35", end: "10:55" };
    expect(changeBooking(101, overItself).problem).toBeNull();
  });

  it("can keep its time during a break, but not move within it", () => {
    startDiary({
      appointments: [
        createAppointment({
          startsAt: at(TODAY, "12:10"),
          endsAt: at(TODAY, "12:30"),
        }),
      ],
    });
    const sameTime = {
      ...SAME_DETAILS,
      feeInRupees: 800,
      start: "12:10",
      end: "12:30",
    };

    expect(changeBooking(101, sameTime).problem).toBeNull();
    const moved = { ...sameTime, start: "12:15" };
    expect(changeBooking(101, moved).problem).toContain("break");
  });

  it("can stay at a removed location, but not move to one", () => {
    const { locations } = createTestDiary();
    startDiary({
      locations: locations.map((location) => ({
        ...location,
        isActive: false,
      })),
      appointments: [createAppointment()],
    });

    expect(changeBooking(101, SAME_DETAILS).problem).toBeNull();
    const elsewhere = { ...SAME_DETAILS, locationId: SOUTH_ID };
    expect(changeBooking(101, elsewhere).problem).toContain("Fill in");
  });

  it("refuses once the patient arrived or the day is over", () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });
    expect(changeBooking(101, SAME_DETAILS).problem).toContain("no longer");

    startDiary({ appointments: [createAppointment()] });
    setNow(TOMORROW, "09:00");
    expect(changeBooking(101, SAME_DETAILS).problem).toContain("no longer");
  });
});

describe("changeStatus", () => {
  it("saves a change that is allowed", () => {
    startDiary({ appointments: [createAppointment()] });
    expect(changeStatus(101, "arrived")).toBe(true);
    expect(getDiary().appointments[0].status).toBe("arrived");
  });

  it("refuses to cancel once the start time has passed", () => {
    startDiary({ appointments: [createAppointment()] });
    setNow(TODAY, "10:30");

    expect(changeStatus(101, "cancelled")).toBe(false);
    expect(getDiary().appointments[0].status).toBe("booked");
  });

  it("refuses a booking that does not exist", () => {
    expect(changeStatus(999, "arrived")).toBe(false);
  });
});

describe("blocked time", () => {
  const BLOCK = { day: TODAY, start: "14:00", end: "15:00", reason: "Dentist" };

  it("can be added, moved and removed", () => {
    expect(blockTime(BLOCK).problem).toBeNull();
    const [{ id }] = getDiary().timeOff;

    const moved = { ...BLOCK, start: "14:30", end: "15:30" };
    expect(changeBlockedTime(id, moved).problem).toBeNull();
    expect(getDiary().timeOff).toEqual([
      {
        id,
        startsAt: at(TODAY, "14:30"),
        endsAt: at(TODAY, "15:30"),
        reason: "Dentist",
      },
    ]);

    unblockTime(id);
    expect(getDiary().timeOff).toEqual([]);
  });

  it.each([
    ["an end before the start", { end: "13:00" }, "The end time must be after"],
    ["a past date", { day: "2026-03-10" }, "That date has passed"],
    ["a booking", { start: "10:00", end: "11:00" }, "You have a booking"],
    ["a break", { start: "11:30", end: "12:30" }, "Lunch 12:00 to 13:00"],
    ["other blocked time", { start: "15:30", end: "16:30" }, "already blocked"],
  ])("refuses %s", (_case, changes, problem) => {
    const otherBlock = {
      id: 300,
      startsAt: at(TODAY, "16:00"),
      endsAt: at(TODAY, "17:00"),
      reason: "",
    };
    startDiary({
      appointments: [createAppointment()],
      timeOff: [otherBlock],
    });

    expect(blockTime({ ...BLOCK, ...changes }).problem).toContain(problem);
    expect(getDiary().timeOff).toEqual([otherBlock]);
  });
});
