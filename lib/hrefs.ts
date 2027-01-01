// A static site cannot have a page for a patient who is added later, so the
// record screen reads the patient from the query string.
export function getPatientHref(patientId: number): string {
  return `/patients/record?id=${patientId}`;
}

/** Opens the record with the consultation of this visit ready to fill in. */
export function getVisitHref(patientId: number, appointmentId: number): string {
  return `${getPatientHref(patientId)}&visit=${appointmentId}`;
}

/** `clinicId` is the location that the calendar is filtered to, or null for all. */
export function getWeekHref(day: string, clinicId: number | null): string {
  return `/calendar?day=${day}${getLocationQuery(clinicId)}`;
}

export function getDayHref(day: string, clinicId: number | null): string {
  return `/calendar/day?day=${day}${getLocationQuery(clinicId)}`;
}

function getLocationQuery(clinicId: number | null): string {
  return clinicId === null ? "" : `&location=${clinicId}`;
}
