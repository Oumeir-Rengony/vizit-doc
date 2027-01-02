import { CalendarScreen } from "@/components/calendar/calendar-screen";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

export default async function CalendarPage() {
  // The layout does not run again when a link opens another page.
  await requireDoctor();

  return <CalendarScreen />;
}
