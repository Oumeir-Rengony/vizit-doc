import { createPatient, findPatient } from "./bookings";
import { findFeeProblem } from "./fee";
import { cleanPhone } from "./phone";
import { getDiary, updateDiary } from "./store";
import { getDay, isDay } from "./time";
import type {
  ActionResult,
  Appointment,
  Consultation,
  ConsultationDetails,
  Patient,
} from "./types";

export type ContactDetails = Pick<Patient, "name" | "phone" | "dateOfBirth">;
export type MedicalSummary = Pick<
  Patient,
  "allergies" | "conditions" | "medicines"
>;

const PROBLEMS = {
  name: "Enter the patient's name.",
  phone: "Enter a valid mobile number, such as 5712 3456.",
  birth: "Enter a date of birth that isn't in the future.",
  duplicate:
    "A patient with that name and number already exists. Search for them in Patients.",
  consultation:
    "Fill in the issue, the diagnosis or the medication before saving.",
};

/** Lower case and without accents, so that "noel" finds "Jean-Noël". */
function simplify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Finds patients by part of their name or number, in order of name. */
export function searchPatients(patients: Patient[], search: string): Patient[] {
  const name = simplify(search.trim());
  const digits = search.replace(/\D/g, "");

  const matches = patients.filter((patient) => {
    const matchesName = simplify(patient.name).includes(name);
    const matchesPhone = digits !== "" && patient.phone.includes(digits);
    return matchesName || matchesPhone;
  });
  return matches.toSorted((first, second) =>
    simplify(first.name).localeCompare(simplify(second.name)),
  );
}

/** Never leaves a blank, which could mean "none" or "nobody asked". */
export function describeAllergies(allergies: Patient["allergies"]): string {
  if (allergies === null) return "Not asked yet";
  if (allergies === "") return "No known allergies";
  return allergies;
}

function findContactProblem(details: ContactDetails): string | null {
  const { name, phone, dateOfBirth } = details;
  if (!name) return PROBLEMS.name;
  if (phone && cleanPhone(phone) === null) return PROBLEMS.phone;

  if (dateOfBirth) {
    const isInFuture = dateOfBirth > getDay(Date.now());
    if (!isDay(dateOfBirth) || isInFuture) return PROBLEMS.birth;
  }
  return null;
}

function isEmptyConsultation(details: ConsultationDetails): boolean {
  return !details.issue && !details.diagnosis && !details.medication;
}

type AddPatientResult =
  | { problem: string; patientId: null }
  | { problem: null; patientId: number };

/** Adds the patient, and their first consultation if it was filled in. */
export function addPatient(
  details: ContactDetails,
  firstConsultation: ConsultationDetails,
): AddPatientResult {
  const problem = findContactProblem(details);
  if (problem) return { problem, patientId: null };

  const { patients, consultations, nextId } = getDiary();
  const phone = cleanPhone(details.phone) ?? "";
  if (findPatient(patients, details.name, phone)) {
    return { problem: PROBLEMS.duplicate, patientId: null };
  }

  const patient = {
    ...createPatient(nextId, details.name, phone),
    dateOfBirth: details.dateOfBirth,
  };
  updateDiary({ patients: [...patients, patient], nextId: nextId + 1 });

  if (!isEmptyConsultation(firstConsultation)) {
    const consultation: Consultation = {
      ...firstConsultation,
      id: nextId + 1,
      patientId: patient.id,
      appointmentId: null,
      createdAt: Date.now(),
    };
    updateDiary({
      consultations: [...consultations, consultation],
      nextId: nextId + 2,
    });
  }

  return { problem: null, patientId: patient.id };
}

function updatePatient(patientId: number, changes: Partial<Patient>) {
  const { patients } = getDiary();
  updateDiary({
    patients: patients.map((patient) =>
      patient.id === patientId ? { ...patient, ...changes } : patient,
    ),
  });
}

export function saveContactDetails(
  patientId: number,
  details: ContactDetails,
  language: Patient["language"],
): ActionResult {
  const problem = findContactProblem(details);
  if (problem) return { problem };

  const phone = cleanPhone(details.phone) ?? "";
  const samePatient = findPatient(getDiary().patients, details.name, phone);
  if (samePatient && samePatient.id !== patientId) {
    return { problem: PROBLEMS.duplicate };
  }

  updatePatient(patientId, { ...details, phone, language });
  return { problem: null };
}

export function saveMedicalSummary(patientId: number, summary: MedicalSummary) {
  updatePatient(patientId, summary);
}

function findConsultationProblem(
  details: ConsultationDetails,
  appointmentId: number | null,
  feeInRupees: number | null,
): string | null {
  if (isEmptyConsultation(details)) return PROBLEMS.consultation;

  const booking = getDiary().appointments.find(
    (appointment) => appointment.id === appointmentId,
  );
  if (!booking) return null;
  return findFeeProblem({ visitTypeId: booking.visitTypeId, feeInRupees });
}

/** The bookings, with a new fee for the one that the patient was seen for. */
function changeFee(
  appointments: Appointment[],
  appointmentId: number | null,
  feeInRupees: number | null,
): Appointment[] {
  return appointments.map((appointment) =>
    appointment.id === appointmentId
      ? { ...appointment, feeInRupees }
      : appointment,
  );
}

type ConsultationTarget = {
  patientId: number;
  /** Null when the patient was seen without a booking. */
  appointmentId: number | null;
  /** When the patient was seen. */
  seenAt: number;
};

export function addConsultation(
  { patientId, appointmentId, seenAt }: ConsultationTarget,
  details: ConsultationDetails,
  /** The fee of the booking. Ignored when there is no booking. */
  feeInRupees: number | null,
): ActionResult {
  const problem = findConsultationProblem(details, appointmentId, feeInRupees);
  if (problem !== null) return { problem };

  const { appointments, consultations, nextId } = getDiary();
  const consultation: Consultation = {
    ...details,
    id: nextId,
    patientId,
    appointmentId,
    createdAt: seenAt,
  };
  updateDiary({
    appointments: changeFee(appointments, appointmentId, feeInRupees),
    consultations: [...consultations, consultation],
    nextId: nextId + 1,
  });
  return { problem: null };
}

export function saveConsultation(
  { id: consultationId, appointmentId }: Consultation,
  details: ConsultationDetails,
  /** The fee of the booking. Ignored when there is no booking. */
  feeInRupees: number | null,
): ActionResult {
  const problem = findConsultationProblem(details, appointmentId, feeInRupees);
  if (problem !== null) return { problem };

  const { appointments, consultations } = getDiary();
  updateDiary({
    appointments: changeFee(appointments, appointmentId, feeInRupees),
    consultations: consultations.map((consultation) =>
      consultation.id === consultationId
        ? { ...consultation, ...details }
        : consultation,
    ),
  });
  return { problem: null };
}

/** Deletes what the doctor wrote. If it belonged to a visit, the visit stays. */
export function deleteConsultation(consultationId: number) {
  const { consultations } = getDiary();
  updateDiary({
    consultations: consultations.filter(
      (consultation) => consultation.id !== consultationId,
    ),
  });
}
