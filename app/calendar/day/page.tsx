import type { Metadata } from "next";

import { DayScreen } from "@/components/calendar/day-screen";

export const metadata: Metadata = { title: "Calendar day" };

export default function CalendarDayPage() {
  return <DayScreen />;
}
