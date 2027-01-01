"use client";

import { useState } from "react";

import { showAddedToast } from "@/components/app/added-toast";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { addBooking, type BookingDetails } from "@/lib/diary/bookings";
import { getInteger, getText } from "@/lib/diary/form";
import { formatLongDay } from "@/lib/diary/time";
import type { ActionResult } from "@/lib/diary/types";

import { BookingForm } from "./booking-form";
import { PatientPicker } from "./patient-picker";

type AddBookingSheetProps = {
  /** The date that the form starts with. */
  day: string;
  /** The location it starts with. Null to suggest one. */
  locationId: number | null;
};

export function AddBookingSheet({ day, locationId }: AddBookingSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSave(form: FormData, details: BookingDetails): ActionResult {
    const result = addBooking({
      ...details,
      knownPatientId: getInteger(form, "patient"),
      name: getText(form, "name", 80),
      phone: getText(form, "phone"),
      isSomeoneElse: getText(form, "someone-else") === "yes",
    });
    if (result.problem === null) {
      setIsOpen(false);
      showAddedToast(
        "Booking added",
        `It is in the diary for ${formatLongDay(details.day)}.`,
      );
    }
    return result;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button />}>Add a booking</SheetTrigger>
      <FormSheetContent
        title="Add a booking"
        description="For someone on the phone or at the desk."
      >
        <BookingForm
          day={day}
          locationId={locationId}
          booking={null}
          submitLabel="Add booking"
          onSave={handleSave}
        >
          <PatientPicker />
        </BookingForm>
      </FormSheetContent>
    </Sheet>
  );
}
