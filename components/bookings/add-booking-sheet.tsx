"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { formatLongDay } from "@/lib/diary/time";

import { BookingForm } from "./booking-form";

/** `day` is the date that the form starts with. */
export function AddBookingSheet({ day }: { day: string }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleAdded(bookingDay: string) {
    setIsOpen(false);
    toast.add({
      title: "Booking added",
      description: `It is in the diary for ${formatLongDay(bookingDay)}.`,
      type: "success",
    });
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button />}>Add a booking</SheetTrigger>
      <FormSheetContent
        title="Add a booking"
        description="For someone on the phone or at the desk."
      >
        <BookingForm day={day} onAdded={handleAdded} />
      </FormSheetContent>
    </Sheet>
  );
}
