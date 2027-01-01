"use client";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { createSheetHandle, Sheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { type BookingDetails, changeBooking } from "@/lib/diary/bookings";
import { formatLongDay, getDay } from "@/lib/diary/time";
import type { ActionResult, Appointment } from "@/lib/diary/types";

import { BookingForm } from "./booking-form";

type BookingToEdit = { appointment: Appointment; patientName: string };

const sheetHandle = createSheetHandle<BookingToEdit>();

export function openEditBookingSheet(booking: BookingToEdit) {
  sheetHandle.openWithPayload(booking);
}

/**
 * Each screen with bookings renders this once, outside its list. Moving a
 * booking can take it out of the list, and would take the sheet with it.
 */
export function EditBookingSheet() {
  return (
    <Sheet handle={sheetHandle}>
      {({ payload: booking }) => (
        <FormSheetContent
          title="Edit booking"
          description="Change the visit, the fee, the date, the times, the location or how they booked."
        >
          {booking ? (
            // Another booking must not start with the details of the last one.
            <EditBookingForm key={booking.appointment.id} {...booking} />
          ) : null}
        </FormSheetContent>
      )}
    </Sheet>
  );
}

function EditBookingForm({ appointment, patientName }: BookingToEdit) {
  function handleSave(_form: FormData, details: BookingDetails): ActionResult {
    const result = changeBooking(appointment.id, details);
    if (result.problem === null) {
      sheetHandle.close();
      toast.add({
        title: "Booking saved",
        description: `It is in the diary for ${formatLongDay(details.day)}, ${details.start} to ${details.end}. Remember to tell the patient about any change.`,
        type: "success",
      });
    }
    return result;
  }

  return (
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
  );
}
