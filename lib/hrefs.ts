// A static site cannot have a page for a patient who is added later, so the
// record screen reads the patient from the query string.
export function getPatientHref(patientId: number): string {
  return `/patients/record?id=${patientId}`;
}

/** Opens the record with the consultation of this visit ready to fill in. */
export function getVisitHref(patientId: number, appointmentId: number): string {
  return `${getPatientHref(patientId)}&visit=${appointmentId}`;
}

/** `locationId` is the location that the calendar is filtered to, or null for all. */
export function getCalendarHref(
  day: string,
  locationId: number | null,
): string {
  return `/?day=${day}${getLocationQuery(locationId)}`;
}

function getLocationQuery(locationId: number | null): string {
  return locationId === null ? "" : `&location=${locationId}`;
}
