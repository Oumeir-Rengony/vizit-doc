import { beforeEach, describe, expect, it } from "vitest";

import {
  addHours,
  changeHours,
  findSameHours,
  type HoursDetails,
  removeLocation,
  removeVisitType,
  saveLocation,
  saveProfile,
  saveVisitType,
} from "@/lib/diary/setup";
import { getDiary } from "@/lib/diary/store";

import {
  CONSULTATION_TYPE_ID,
  createAppointment,
  NORTH_ID,
  SOUTH_ID,
  startDiary,
} from "../support/test-diary";

const SATURDAY = 6;
const MONDAY = 1;

beforeEach(() => {
  startDiary();
});

describe("locations", () => {
  const EAST = {
    name: "East Clinic",
    shortName: "EC",
    address: "3 East Road",
    area: "Flacq",
    phone: "",
  };

  it("can be added and changed", () => {
    expect(saveLocation(null, EAST).problem).toBeNull();
    const added = getDiary().locations.at(-1);
    expect(added).toMatchObject({ ...EAST, isActive: true });

    const renamed = { ...EAST, name: "Eastern Clinic" };
    expect(saveLocation(added?.id ?? null, renamed).problem).toBeNull();
    expect(getDiary().locations).toHaveLength(3);
    expect(getDiary().locations.at(-1)?.name).toBe("Eastern Clinic");
  });

  it("need their details, a known area and their own short name", () => {
    const withoutName = saveLocation(null, { ...EAST, name: "" });
    expect(withoutName.problem).toContain("Fill in the name");
    const elsewhere = saveLocation(null, { ...EAST, area: "Paris" });
    expect(elsewhere.problem).toContain("Fill in the name");
    const sameShortName = saveLocation(null, { ...EAST, shortName: "nc" });
    expect(sameShortName.problem).toContain("short name");
    expect(getDiary().locations).toHaveLength(2);
  });

  it("free their short name, and take their hours along, when removed", () => {
    startDiary({ appointments: [createAppointment()] });
    removeLocation(NORTH_ID);

    expect(getDiary().locations[0]).toMatchObject({
      name: "North Clinic",
      isActive: false,
    });
    expect(getDiary().workingHours).toEqual([]);
    expect(getDiary().appointments).toHaveLength(1);
    expect(saveLocation(null, { ...EAST, shortName: "NC" }).problem).toBeNull();
  });
});

describe("weekly hours", () => {
  const MORNING: HoursDetails = {
    start: "08:00",
    end: "12:00",
    locationId: SOUTH_ID,
    breaks: [],
  };

  it("adds the hours to each of the days, with the breaks in order", () => {
    const breaks = [
      { start: "11:00", end: "11:15", note: "" },
      { start: "09:00", end: "09:15", note: "Tea" },
    ];
    expect(addHours([SATURDAY, 0], { ...MORNING, breaks }).problem).toBeNull();

    const added = getDiary().workingHours.slice(-2);
    expect(added.map((hours) => hours.weekday)).toEqual([SATURDAY, 0]);
    expect(added[0].breaks.map((pause) => pause.start)).toEqual([
      "09:00",
      "11:00",
    ]);
    expect(added[0].id).not.toBe(added[1].id);
  });

  it("needs a day", () => {
    expect(addHours([], MORNING).problem).toContain("at least one day");
  });

  it.each<[string, Partial<HoursDetails>, string]>([
    ["an end before the start", { end: "07:00" }, "The end time must be after"],
    [
      "a break outside the hours",
      { breaks: [{ start: "11:45", end: "12:15", note: "" }] },
      "inside the working hours",
    ],
    [
      "a break that ends before it starts",
      { breaks: [{ start: "10:00", end: "09:00", note: "" }] },
      "end after it starts",
    ],
    [
      "breaks that overlap",
      {
        breaks: [
          { start: "10:00", end: "10:30", note: "" },
          { start: "09:00", end: "10:15", note: "" },
        ],
      },
      "Two of those breaks overlap",
    ],
  ])("refuses %s", (_case, changes, problem) => {
    const result = addHours([SATURDAY], { ...MORNING, ...changes });
    expect(result.problem).toContain(problem);
    expect(getDiary().workingHours).toHaveLength(5);
  });

  it("refuses hours that overlap on one of the days", () => {
    const result = addHours([SATURDAY, MONDAY], MORNING);
    expect(result.problem).toContain("overlap hours");
    expect(getDiary().workingHours).toHaveLength(5);
  });

  it("changes several days at once without overlapping themselves", () => {
    const [monday] = getDiary().workingHours;
    const sameHours = findSameHours(monday, getDiary().workingHours);
    expect(sameHours.map((hours) => hours.weekday)).toEqual([2, 3, 4, 5]);

    const ids = [monday.id, sameHours[0].id];
    expect(changeHours(ids, MORNING).problem).toBeNull();
    const starts = getDiary().workingHours.map((hours) => hours.start);
    expect(starts).toEqual(["08:00", "08:00", "09:00", "09:00", "09:00"]);
    const weekdays = getDiary().workingHours.map((hours) => hours.weekday);
    expect(weekdays).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("visit types", () => {
  it("can be added, changed and removed", () => {
    saveVisitType(null, { name: "Vaccine", feeInRupees: 300 });
    expect(getDiary().visitTypes.at(-1)).toMatchObject({
      name: "Vaccine",
      feeInRupees: 300,
      isActive: true,
    });

    saveVisitType(CONSULTATION_TYPE_ID, { name: "Check", feeInRupees: 0 });
    removeVisitType(CONSULTATION_TYPE_ID);
    expect(getDiary().visitTypes[0]).toEqual({
      id: CONSULTATION_TYPE_ID,
      name: "Check",
      feeInRupees: 0,
      isActive: false,
    });
  });

  it("need a name and a valid fee", () => {
    const withoutName = saveVisitType(null, { name: "", feeInRupees: 300 });
    const withoutFee = saveVisitType(null, { name: "X", feeInRupees: null });
    expect(withoutName.problem).not.toBeNull();
    expect(withoutFee.problem).not.toBeNull();
    expect(getDiary().visitTypes).toHaveLength(2);
  });
});

describe("profile", () => {
  it("needs every field", () => {
    const doctor = { name: "Dr New", specialty: "GP", councilNumber: "T-2" };
    expect(saveProfile({ ...doctor, specialty: "" }).problem).not.toBeNull();
    expect(getDiary().doctor.name).toBe("Dr Test");
    expect(saveProfile(doctor).problem).toBeNull();
    expect(getDiary().doctor).toEqual(doctor);
  });
});
