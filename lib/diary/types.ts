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

/** A pause within working hours, such as lunch. It cannot be booked. */
export type Break = {
  start: string;
  end: string;
  /** Such as "Lunch". Empty when there is none. */
  note: string;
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
  /** Earliest first. */
  breaks: Break[];
};

export type VisitType = {
  id: number;
  name: string;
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
  /** Null when not asked yet. Empty when asked, and there are none known. */
  allergies: string | null;
  conditions: string;
  medicines: string;
};

export type Appointment = {
  id: number;
  clinicId: number;
  /** Null when Setup had no visits to choose from. */
  visitTypeId: number | null;
  /**
   * The fee of this booking. It starts as the usual fee of the visit, and the
   * doctor can charge more or less. Only a booking without a visit can have none.
   */
  feeInRupees: number | null;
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
