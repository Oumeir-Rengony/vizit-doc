"use client";

import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { formatDate } from "@/lib/diary/time";

import { DayCalendarPopup } from "./day-calendar-popup";

type DatePickerProps = {
  /** For the label of the field. */
  id: string;
  /** Adds the day to the form data, such as "2026-12-28". */
  name?: string;
  /** The day, when the form keeps it. Otherwise use defaultValue. */
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  /** For a date that may be left empty. */
  canClear?: boolean;
  onValueChange?: (day: string) => void;
};

/** A form field that opens a calendar. */
export function DatePicker({
  id,
  name,
  value,
  defaultValue = "",
  min,
  max,
  canClear = false,
  onValueChange,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [ownDay, setOwnDay] = useState(defaultValue);
  const day = value ?? ownDay;
  const valueId = `${id}-value`;

  function handleChange(newDay: string) {
    setOwnDay(newDay);
    setIsOpen(false);
    onValueChange?.(newDay);
  }

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          // The label names the button, so the date has to be its description.
          render={<Button id={id} variant="field" aria-describedby={valueId} />}
        >
          {day === "" ? (
            <span id={valueId} className="text-muted-foreground">
              Pick a date
            </span>
          ) : (
            <span id={valueId}>{formatDate(day)}</span>
          )}
          <CalendarIcon
            data-icon="inline-end"
            className="text-muted-foreground"
          />
        </PopoverTrigger>
        <DayCalendarPopup
          align="start"
          day={day}
          min={min}
          max={max}
          onPick={handleChange}
        >
          {canClear && day !== "" ? (
            <Button
              variant="ghost"
              className="m-2 mt-0"
              onClick={() => handleChange("")}
            >
              Clear date
            </Button>
          ) : null}
        </DayCalendarPopup>
      </Popover>
      {name ? <input type="hidden" name={name} value={day} /> : null}
    </>
  );
}
