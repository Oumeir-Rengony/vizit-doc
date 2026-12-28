import type { Metadata } from "next";

import { WeekScreen } from "@/components/calendar/week-screen";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return <WeekScreen />;
}
