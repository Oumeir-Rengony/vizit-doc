import {
  addDays,
  DAY_MS,
  getDay,
  getWeekday,
  HOUR_MS,
  MINUTE_MS,
  toTime,
} from "./time";
import type {
  Appointment,
  Clinic,
  Consultation,
  ConsultationDetails,
  Diary,
  Doctor,
  Patient,
  VisitType,
  WorkingHours,
} from "./types";

// A made-up doctor, diary and patients. Everything is placed around the current
// day, so every screen always has something to show.

type VisitName = "Consultation" | "Follow-up" | "Child consultation";

type PastVisit = ConsultationDetails & { daysAgo: number; type: VisitName };
type PastNote = ConsultationDetails & { daysAgo: number };

type DemoPatient = {
  name: string;
  born: string;
  allergies?: string;
  conditions?: string;
  medicines?: string;
  /** Visits from before the diary starts. */
  history?: PastVisit[];
  withoutBooking?: PastNote[];
};

const DOCTOR: Doctor = {
  name: "Dr Karim Joomun",
  specialty: "General practitioner",
  councilNumber: "DEMO-001",
};

const CLINIC: Clinic = {
  id: 1,
  name: "Cabinet Belle Rose (demo)",
  address: "12 Demo Avenue",
  area: "Quatre Bornes",
  phone: "+230 000 0101",
};

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const MONDAY_TO_FRIDAY = [1, 2, 3, 4, 5];
const SESSIONS = [
  { weekdays: EVERY_DAY, start: "08:30", end: "12:30" },
  { weekdays: MONDAY_TO_FRIDAY, start: "16:00", end: "19:00" },
];

const VISIT_TYPES: (VisitType & { name: VisitName })[] = [
  { id: 1, name: "Consultation", minutes: 20, feeInRupees: 700, isActive: true },
  { id: 2, name: "Follow-up", minutes: 15, feeInRupees: 500, isActive: true },
  {
    id: 3,
    name: "Child consultation",
    minutes: 20,
    feeInRupees: 700,
    isActive: true,
  },
];

const ADULTS: DemoPatient[] = [
  {
    name: "Sarah B.", born: "1984-05-14", allergies: "Penicillin (rash)", conditions: "Type 2 diabetes, since 2021", medicines: "Metformin 500 mg, twice a day",
    history: [
      { daysAgo: 410, type: "Consultation", issue: "Tired and thirsty for two months.", diagnosis: "Type 2 diabetes. Fasting glucose 8.9.", medication: "Metformin 500 mg, once a day" },
      { daysAgo: 320, type: "Follow-up", issue: "Diabetes check.", diagnosis: "HbA1c 7.8%, still above target. Tolerates metformin well.", medication: "Metformin 500 mg, increased to twice a day" },
      { daysAgo: 140, type: "Follow-up", issue: "Diabetes check.", diagnosis: "HbA1c 6.9%, on target. Weight down 4 kg. Feet and eyes fine.", medication: "Metformin 500 mg, twice a day, for six months" },
    ],
    withoutBooking: [{ daysAgo: 60, issue: "Phoned: shaky before lunch.", diagnosis: "Likely low blood sugar after skipping breakfast. To eat before taking metformin.", medication: "" }],
  },
  {
    name: "Kevin L.", born: "1971-11-02", allergies: "", conditions: "High blood pressure", medicines: "Amlodipine 5 mg, once a day",
    history: [
      { daysAgo: 260, type: "Consultation", issue: "Headaches for three weeks.", diagnosis: "High blood pressure. 158/96, same on second reading.", medication: "Amlodipine 5 mg, once a day" },
      { daysAgo: 200, type: "Follow-up", issue: "Blood pressure check.", diagnosis: "Well controlled, 136/84. No ankle swelling.", medication: "Amlodipine 5 mg, once a day, for three months" },
    ],
  },
  {
    name: "Marie-Ange C.", born: "1958-02-27", allergies: "Aspirin", conditions: "Knee osteoarthritis, high cholesterol", medicines: "Atorvastatin 20 mg, at night",
    history: [
      { daysAgo: 300, type: "Consultation", issue: "Right knee pain on stairs.", diagnosis: "Knee osteoarthritis. No swelling. Referred for physiotherapy.", medication: "Paracetamol 1 g, when needed, up to three times a day" },
      { daysAgo: 90, type: "Follow-up", issue: "Knee and cholesterol check.", diagnosis: "Knee better after eight sessions. Cholesterol on target.", medication: "Atorvastatin 20 mg, at night, for six months" },
    ],
  },
  { name: "Rajiv P.", born: "1990-08-19", allergies: "", conditions: "Asthma", medicines: "Salbutamol inhaler, when needed", history: [{ daysAgo: 180, type: "Consultation", issue: "Wheeze after a cold.", diagnosis: "Mild asthma flare. Inhaler technique corrected.", medication: "Salbutamol inhaler, two puffs when needed" }] },
  { name: "Ashwin D.", born: "1979-01-08" },
  { name: "Lucie T.", born: "1996-06-30" },
  { name: "Yusuf M.", born: "1965-09-12", conditions: "Gout" },
  { name: "Devi N.", born: "1988-12-03" },
  { name: "Olivier R.", born: "1974-04-21" },
  { name: "Jean-Noël F.", born: "1949-10-17", conditions: "High blood pressure", medicines: "Perindopril 4 mg, once a day" },
  { name: "Nadia S.", born: "2001-03-09" },
  { name: "Vikram J.", born: "1983-07-25" },
  { name: "Christelle A.", born: "1992-01-31", allergies: "Shellfish" },
  { name: "Imran K.", born: "1969-05-06" },
  { name: "Pooja G.", born: "1998-09-28" },
  { name: "Stéphane V.", born: "1955-12-20" },
];
const CHILDREN: DemoPatient[] = [
  { name: "Fatima H.", born: "2019-04-11", allergies: "Peanuts" },
  { name: "Meera S.", born: "2022-08-02" },
  { name: "Lucas B.", born: "2017-02-15", conditions: "Eczema" },
  { name: "Aarav P.", born: "2020-10-23" },
  { name: "Chloé D.", born: "2023-06-05" },
  { name: "Zayn M.", born: "2016-11-19" },
];

const SAMPLE_CONSULTATIONS: Record<VisitName, ConsultationDetails[]> = {
  Consultation: [
    { issue: "Sore throat and runny nose for three days.", diagnosis: "Viral sore throat. No fever.", medication: "Paracetamol 1 g, three times a day, for three days" },
    { issue: "Lower back pain after lifting.", diagnosis: "Muscle strain. No numbness or weakness.", medication: "Ibuprofen 400 mg, three times a day with food, for five days" },
    { issue: "Heartburn after meals for a month.", diagnosis: "Acid reflux. No warning signs.", medication: "Omeprazole 20 mg, before breakfast, for four weeks" },
  ],
  "Follow-up": [
    { issue: "Check after treatment.", diagnosis: "Recovered. Examination normal.", medication: "" },
    { issue: "Check after treatment.", diagnosis: "Improving slowly.", medication: "Same treatment for two more weeks" },
  ],
  "Child consultation": [
    { issue: "Mild fever since yesterday, drinking well.", diagnosis: "Viral fever. Ears and chest clear.", medication: "Paracetamol syrup by weight, every six hours if needed" },
    { issue: "Cough at night for a week.", diagnosis: "Common cold. Chest clear.", medication: "" },
  ],
};

const FIRST_DAY_OFFSET = -10;
const LAST_DAY_OFFSET = 5;

// Patients are numbered from 1, and everything else from here.
const FIRST_RECORD_ID = 1000;

export function createDemoDiary(now: number): Diary {
  const today = getDay(now);
  const appointments: Appointment[] = [];
  const consultations: Consultation[] = [];
  let nextId = FIRST_RECORD_ID;

  function takeId(): number {
    const id = nextId;
    nextId += 1;
    return id;
  }

  function addVisit(
    visit: Pick<Appointment, "patientId" | "startsAt" | "status" | "source">,
    visitType: VisitType,
    details: ConsultationDetails | null,
  ) {
    const appointment: Appointment = {
      ...visit,
      id: takeId(),
      clinicId: CLINIC.id,
      visitTypeId: visitType.id,
      endsAt: visit.startsAt + visitType.minutes * MINUTE_MS,
    };
    appointments.push(appointment);

    if (details) {
      addConsultation(
        visit.patientId,
        appointment.id,
        visit.startsAt,
        details,
      );
    }
  }

  function addConsultation(
    patientId: number,
    appointmentId: number | null,
    createdAt: number,
    { issue, diagnosis, medication }: ConsultationDetails,
  ) {
    consultations.push({
      id: takeId(),
      patientId,
      appointmentId,
      createdAt,
      issue,
      diagnosis,
      medication,
    });
  }

  const demoPatients = [...ADULTS, ...CHILDREN];
  const patients = demoPatients.map(createPatientRecord);

  demoPatients.forEach((demoPatient, index) => {
    const patientId = index + 1;

    for (const visit of demoPatient.history ?? []) {
      // A different time for each patient, so two old visits cannot overlap.
      const midnight = toTime(addDays(today, -visit.daysAgo), "00:00");
      const startsAt = midnight + 9 * HOUR_MS + index * 30 * MINUTE_MS;
      addVisit(
        { patientId, startsAt, status: "completed", source: "phone" },
        findVisitType(visit.type),
        visit,
      );
    }
    for (const note of demoPatient.withoutBooking ?? []) {
      const createdAt = toTime(addDays(today, -note.daysAgo), "11:00");
      addConsultation(patientId, null, createdAt, note);
    }
  });

  let slotCount = 0;
  let adultCount = 0;
  let childCount = 0;

  function fillSession(dayOffset: number, sessionStart: number, end: number) {
    const lastStart = end - 45 * MINUTE_MS;
    let startsAt = sessionStart;

    while (startsAt < lastStart) {
      slotCount += 1;
      const visitType = VISIT_TYPES[slotCount % VISIT_TYPES.length];

      // Leave gaps, with more of them in the days ahead.
      const bookedOutOfFive = dayOffset <= 0 ? 3 : 2;
      const isBooked = slotCount % 5 < bookedOutOfFive;
      if (isBooked) {
        let patientId: number;
        if (visitType.name === "Child consultation") {
          patientId = ADULTS.length + (childCount % CHILDREN.length) + 1;
          childCount += 1;
        } else {
          patientId = (adultCount % ADULTS.length) + 1;
          adultCount += 1;
        }

        let status: Appointment["status"] = "booked";
        if (startsAt < now) {
          status = slotCount % 11 === 0 ? "no_show" : "completed";
        }

        // A few finished visits have nothing written yet, as on a real day.
        const samples = SAMPLE_CONSULTATIONS[visitType.name];
        const isWrittenUp = status === "completed" && slotCount % 7 !== 0;
        const details = isWrittenUp
          ? samples[slotCount % samples.length]
          : null;
        const source = slotCount % 4 === 3 ? "walk_in" : "phone";
        addVisit({ patientId, startsAt, status, source }, visitType, details);
      }

      const quarterHours = Math.ceil(visitType.minutes / 15);
      startsAt += quarterHours * 15 * MINUTE_MS;
    }
  }

  for (
    let dayOffset = FIRST_DAY_OFFSET;
    dayOffset <= LAST_DAY_OFFSET;
    dayOffset++
  ) {
    const day = getDay(now + dayOffset * DAY_MS);
    for (const session of SESSIONS) {
      if (!session.weekdays.includes(getWeekday(day))) continue;
      fillSession(
        dayOffset,
        toTime(day, session.start),
        toTime(day, session.end),
      );
    }
  }

  const workingHours: WorkingHours[] = [];
  for (const { weekdays, start, end } of SESSIONS) {
    for (const weekday of weekdays) {
      workingHours.push({
        id: takeId(),
        clinicId: CLINIC.id,
        weekday,
        start,
        end,
      });
    }
  }

  return {
    doctor: DOCTOR,
    clinics: [CLINIC],
    workingHours,
    visitTypes: VISIT_TYPES,
    timeOff: [],
    patients,
    appointments,
    consultations,
    nextId,
  };
}

function createPatientRecord(demoPatient: DemoPatient, index: number): Patient {
  return {
    id: index + 1,
    name: demoPatient.name,
    phone: `+2300000${200 + index}`,
    language: "en",
    dateOfBirth: demoPatient.born,
    allergies: demoPatient.allergies ?? "",
    conditions: demoPatient.conditions ?? "",
    medicines: demoPatient.medicines ?? "",
  };
}

function findVisitType(name: VisitName): VisitType {
  const visitType = VISIT_TYPES.find((candidate) => candidate.name === name);
  if (!visitType) throw new Error(`Unknown visit type: "${name}".`);
  return visitType;
}
