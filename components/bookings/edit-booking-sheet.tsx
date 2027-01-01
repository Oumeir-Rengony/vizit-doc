"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { type BookingDetails, changeBooking } from "@/lib/diary/bookings";
import { formatLongDay, getDay } from "@/lib/diary/time";
import type { ActionResult, Appointment } from "@/lib/diary/types";

import { BookingForm } from "./booking-form";

type EditBookingSheetProps = {
  appointment: Appointment;
  patientName: string;
};

export function EditBookingSheet({
  appointment,
  patientName,
}: EditBookingSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSave(_form: FormData, details: BookingDetails): ActionResult {
    const result = changeBooking(appointment.id, details);
    if (result.problem === null) {
      setIsOpen(false);
      toast.add({
        title: "Booking saved",
        description: `It is in the diary for ${formatLongDay(details.day)}, ${details.start} to ${details.end}. Remember to tell the patient about any change.`,
        type: "success",
      });
    }
    return result;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Edit booking for ${patientName}`}
          />
        }
      >
        Edit booking
      </SheetTrigger>
      <FormSheetContent
        title="Edit booking"
        description="Change the visit, the date, the times, the location or how they booked."
      >
        <BookingForm
          day={getDay(appointment.startsAt)}
          clinicId={appointment.clinicId}
          booking={appointment}
          submitLabel="Save booking"
          onSave={handleSave}
        >
          <p className="flex flex-col rounded-lg bg-accent p-3">
            <span className="text-sm">Booking for</span>
            <span className="font-semibold">{patientName}</span>
          </p>
        </BookingForm>
      </FormSheetContent>
    </Sheet>
  );
}
