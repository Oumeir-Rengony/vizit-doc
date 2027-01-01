export type AppointmentStatus =
  "booked" | "arrived" | "completed" | "no_show" | "cancelled";

export type BookingSource = "phone" | "walk_in";

export type Doctor = {
  name: string;
  specialty: string;
  councilNumber: string;
};

export type Clinic = {
  id: number;
  name: string;
  /** Fits on a booking in the calendar, such as "BR". */
  shortName: string;
  address: string;
  area: string;
  phone: string;
  /** False once removed. Old bookings still need its name. */
  isActive: boolean;
};

export type WorkingHours = {
  id: number;
  /** The usual location. A booking can still be anywhere. */
  clinicId: number;
  /** 0 is Sunday. */
  weekday: number;
  /** Times are written as "08:30". */
  start: string;
  end: string;
};

export type VisitType = {
  id: number;
  name: string;
  minutes: number;
  feeInRupees: number;
  /** False once removed. Old bookings still need its name. */
  isActive: boolean;
};

/** Points in time are stored as milliseconds, like Date.now(). */
export type TimeOff = {
  id: number;
  startsAt: number;
  endsAt: number;
  reason: string;
};

export type Patient = {
  id: number;
  name: string;
  /** Empty when there is no number. */
  phone: string;
  language: "en" | "fr";
  /** Written as "1984-05-14", or empty when unknown. */
  dateOfBirth: string;
  allergies: string;
  conditions: string;
  medicines: string;
};

export type Appointment = {
  id: number;
  clinicId: number;
  visitTypeId: number;
  patientId: number;
  startsAt: number;
  endsAt: number;
  status: AppointmentStatus;
  source: BookingSource;
};

export type ConsultationDetails = {
  issue: string;
  diagnosis: string;
  medication: string;
};

export type Consultation = ConsultationDetails & {
  id: number;
  patientId: number;
  /** Null when the patient was seen without a booking. */
  appointmentId: number | null;
  createdAt: number;
};

export type Diary = {
  doctor: Doctor;
  clinics: Clinic[];
  workingHours: WorkingHours[];
  visitTypes: VisitType[];
  timeOff: TimeOff[];
  patients: Patient[];
  appointments: Appointment[];
  consultations: Consultation[];
  /** The ID that the next new record gets. */
  nextId: number;
};

/** The outcome of an action: a problem to show, or null when it worked. */
export type ActionResult = { problem: string | null };
