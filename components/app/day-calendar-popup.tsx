"use client";

import { type ReactNode, useRef } from "react";
import { enGB } from "react-day-picker/locale/en-GB";

import { Calendar } from "@/components/ui/calendar";
import { PopoverContent } from "@/components/ui/popover";
import { useNow } from "@/lib/diary/clock";
import { getDay, isDay } from "@/lib/diary/time";

const YEARS_BACK = 10;
const YEARS_AHEAD = 5;

type DayCalendarPopupProps = {
  align: "start" | "end";
  /** The selected day, or empty. */
  day: string;
  /** The first day that can be picked. Ten years ago if left out. */
  min?: string;
  /** The last day that can be picked. Five years from now if left out. */
  max?: string;
  onPick: (day: string) => void;
  /** Shown below the calendar. */
  children?: ReactNode;
};

/** The calendar inside a Popover. Days are text, such as "2026-12-28". */
export function DayCalendarPopup({
  align,
  day,
  min,
  max,
  onPick,
  children,
}: DayCalendarPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const today = getDay(useNow());
  const thisYear = Number(today.slice(0, 4));
  const firstDate = toCalendarDate(min ?? `${thisYear - YEARS_BACK}-01-01`);
  const lastDate = toCalendarDate(max ?? `${thisYear + YEARS_AHEAD}-12-31`);
  const selectedDate = isDay(day) ? toCalendarDate(day) : undefined;

  // Arrow keys then move from the selected day, or from today. It is the only
  // day that the Tab key can reach.
  function findDayToFocus() {
    const popup = popupRef.current;
    return popup?.querySelector<HTMLElement>('td button[tabindex="0"]');
  }

  return (
    <PopoverContent
      ref={popupRef}
      align={align}
      aria-label="Pick a date"
      initialFocus={findDayToFocus}
      className="w-auto gap-0 p-0"
    >
      <Calendar
        mode="single"
        required
        locale={enGB}
        captionLayout="dropdown"
        today={toCalendarDate(today)}
        startMonth={firstDate}
        endMonth={lastDate}
        disabled={{ before: firstDate, after: lastDate }}
        defaultMonth={selectedDate}
        selected={selectedDate}
        onSelect={(date) => onPick(fromCalendarDate(date))}
      />
      {children}
    </PopoverContent>
  );
}

// The calendar works with dates in the time zone of the browser. Only their
// year, month and day are used, so the day is the same in every time zone.

function toCalendarDate(day: string): Date {
  const [year, month, dayOfMonth] = day.split("-").map(Number);
  return new Date(year, month - 1, dayOfMonth);
}

function fromCalendarDate(date: Date): string {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}
