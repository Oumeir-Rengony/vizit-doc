import { getDiary, updateDiary } from "./store";
import { isTimeOfDay } from "./time";
import type {
  ActionResult,
  Break,
  Clinic,
  Doctor,
  WorkingHours,
} from "./types";

// Towns offered when adding a location.
export const AREAS = [
  "Curepipe",
  "Ebene",
  "Flacq",
  "Grand Baie",
  "Mahebourg",
  "Moka",
  "Port Louis",
  "Quatre Bornes",
  "Rose Hill",
  "Triolet",
  "Vacoas",
];

// In the order of a working week. The numbers are those of Date.getDay().
export const WEEKDAYS = [
  { number: 1, name: "Monday" },
  { number: 2, name: "Tuesday" },
  { number: 3, name: "Wednesday" },
  { number: 4, name: "Thursday" },
  { number: 5, name: "Friday" },
  { number: 6, name: "Saturday" },
  { number: 0, name: "Sunday" },
];

const PROBLEMS = {
  location: "Fill in the name, short name and address.",
  shortName: "Another location has that short name. Choose a different one.",
  days: "Choose at least one day.",
  time: "The end time must be after the start time.",
  breakTime:
    "Each break must end after it starts, and be inside the working hours.",
  breakOverlap: "Two of those breaks overlap.",
  hours: "Those hours overlap hours you already have.",
  visit: "Give the visit a name, a length from 5 to 240 minutes and a fee.",
  profile: "Fill in your name, specialty and registration number.",
};

export function saveProfile(doctor: Doctor): ActionResult {
  if (!doctor.name || !doctor.specialty || !doctor.councilNumber) {
    return { problem: PROBLEMS.profile };
  }
  updateDiary({ doctor });
  return { problem: null };
}

type ClinicDetails = Omit<Clinic, "id" | "isActive">;

/** Adds a location, or changes the one with the given ID. */
export function saveClinic(
  clinicId: number | null,
  details: ClinicDetails,
): ActionResult {
  const { name, shortName, address, area } = details;
  if (!name || !shortName || !address || !AREAS.includes(area)) {
    return { problem: PROBLEMS.location };
  }

  const { clinics, nextId } = getDiary();
  const isShortNameTaken = clinics.some(
    (clinic) =>
      clinic.isActive &&
      clinic.id !== clinicId &&
      clinic.shortName.toLowerCase() === shortName.toLowerCase(),
  );
  if (isShortNameTaken) return { problem: PROBLEMS.shortName };

  if (clinicId === null) {
    updateDiary({
      clinics: [...clinics, { ...details, id: nextId, isActive: true }],
      nextId: nextId + 1,
    });
    return { problem: null };
  }

  updateDiary({
    clinics: clinics.map((clinic) =>
      clinic.id === clinicId ? { ...clinic, ...details } : clinic,
    ),
  });
  return { problem: null };
}

/** Also removes the hours there. Bookings stay, and keep the name. */
export function removeClinic(clinicId: number) {
  const { clinics, workingHours } = getDiary();

  updateDiary({
    clinics: clinics.map((clinic) =>
      clinic.id === clinicId ? { ...clinic, isActive: false } : clinic,
    ),
    workingHours: workingHours.filter((hours) => hours.clinicId !== clinicId),
  });
}

export type HoursDetails = Pick<
  WorkingHours,
  "start" | "end" | "clinicId" | "breaks"
>;

/** Adds the same hours to each of the weekdays. */
export function addHours(
  weekdays: number[],
  details: HoursDetails,
): ActionResult {
  if (weekdays.length === 0) return { problem: PROBLEMS.days };

  const { workingHours, nextId } = getDiary();
  const problem = findHoursProblem(details, weekdays, workingHours);
  if (problem !== null) return { problem };

  const newHours: WorkingHours[] = weekdays.map((weekday, index) => ({
    ...details,
    breaks: sortBreaks(details.breaks),
    id: nextId + index,
    weekday,
  }));
  updateDiary({
    workingHours: [...workingHours, ...newHours],
    nextId: nextId + newHours.length,
  });
  return { problem: null };
}

/** Gives the same new details to each of the hours. Their weekdays stay. */
export function changeHours(
  hoursIds: number[],
  details: HoursDetails,
): ActionResult {
  const { workingHours } = getDiary();
  const weekdays = workingHours
    .filter((hours) => hoursIds.includes(hours.id))
    .map((hours) => hours.weekday);
  const otherHours = workingHours.filter(
    (hours) => !hoursIds.includes(hours.id),
  );
  const problem = findHoursProblem(details, weekdays, otherHours);
  if (problem !== null) return { problem };

  const breaks = sortBreaks(details.breaks);
  updateDiary({
    workingHours: workingHours.map((hours) =>
      hoursIds.includes(hours.id) ? { ...hours, ...details, breaks } : hours,
    ),
  });
  return { problem: null };
}

function findHoursProblem(
  { start, end, breaks }: HoursDetails,
  weekdays: number[],
  otherHours: WorkingHours[],
): string | null {
  if (!isTimeOfDay(start) || !isTimeOfDay(end) || end <= start) {
    return PROBLEMS.time;
  }

  const areBreaksInside = breaks.every(
    (pause) =>
      isTimeOfDay(pause.start) &&
      isTimeOfDay(pause.end) &&
      pause.end > pause.start &&
      pause.start >= start &&
      pause.end <= end,
  );
  if (!areBreaksInside) return PROBLEMS.breakTime;

  const sortedBreaks = sortBreaks(breaks);
  const doBreaksOverlap = sortedBreaks.some(
    (pause, index) => index > 0 && sortedBreaks[index - 1].end > pause.start,
  );
  if (doBreaksOverlap) return PROBLEMS.breakOverlap;

  const hasOverlap = otherHours.some(
    (hours) =>
      weekdays.includes(hours.weekday) &&
      hours.start < end &&
      hours.end > start,
  );
  return hasOverlap ? PROBLEMS.hours : null;
}

function sortBreaks(breaks: Break[]): Break[] {
  return breaks.toSorted((first, second) =>
    first.start.localeCompare(second.start),
  );
}

/** Other weekdays with exactly the same hours, which often change together. */
export function findSameHours(
  hours: WorkingHours,
  workingHours: WorkingHours[],
): WorkingHours[] {
  return workingHours.filter(
    (candidate) =>
      candidate.id !== hours.id &&
      candidate.start === hours.start &&
      candidate.end === hours.end &&
      candidate.clinicId === hours.clinicId &&
      JSON.stringify(candidate.breaks) === JSON.stringify(hours.breaks),
  );
}

export function removeHours(hoursId: number) {
  const { workingHours } = getDiary();
  updateDiary({
    workingHours: workingHours.filter((hours) => hours.id !== hoursId),
  });
}

type VisitTypeDetails = {
  name: string;
  minutes: number | null;
  feeInRupees: number | null;
};

/** Adds a visit type, or changes the one with the given ID. */
export function saveVisitType(
  visitTypeId: number | null,
  { name, minutes, feeInRupees }: VisitTypeDetails,
): ActionResult {
  const isLengthValid = minutes !== null && minutes >= 5 && minutes <= 240;
  const isFeeValid =
    feeInRupees !== null && feeInRupees >= 0 && feeInRupees <= 1_000_000;
  if (!name || !isLengthValid || !isFeeValid) {
    return { problem: PROBLEMS.visit };
  }

  const { visitTypes, nextId } = getDiary();
  if (visitTypeId === null) {
    const visitType = {
      id: nextId,
      name,
      minutes,
      feeInRupees,
      isActive: true,
    };
    updateDiary({ visitTypes: [...visitTypes, visitType], nextId: nextId + 1 });
    return { problem: null };
  }

  updateDiary({
    visitTypes: visitTypes.map((visitType) =>
      visitType.id === visitTypeId
        ? { ...visitType, name, minutes, feeInRupees }
        : visitType,
    ),
  });
  return { problem: null };
}

export function removeVisitType(visitTypeId: number) {
  const { visitTypes } = getDiary();
  updateDiary({
    visitTypes: visitTypes.map((visitType) =>
      visitType.id === visitTypeId
        ? { ...visitType, isActive: false }
        : visitType,
    ),
  });
}
