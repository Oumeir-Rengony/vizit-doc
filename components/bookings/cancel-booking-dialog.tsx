"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  createAlertDialogHandle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";
import { changeStatus } from "@/lib/diary/bookings";

type BookingToCancel = { appointmentId: number; patientName: string };

const dialogHandle = createAlertDialogHandle<BookingToCancel>();

export function openCancelBookingDialog(booking: BookingToCancel) {
  dialogHandle.openWithPayload(booking);
}

/**
 * Each screen with bookings renders this once, outside its list. A booking can
 * leave the list while the dialog is open, and would take the dialog with it.
 */
export function CancelBookingDialog() {
  return (
    <AlertDialog handle={dialogHandle}>
      {({ payload: booking }) =>
        booking ? <CancelBookingContent {...booking} /> : null
      }
    </AlertDialog>
  );
}

function CancelBookingContent({ appointmentId, patientName }: BookingToCancel) {
  function handleCancel() {
    dialogHandle.close();

    // The start time can pass while the question is on the screen.
    const wasCancelled = changeStatus(appointmentId, "cancelled");
    if (!wasCancelled) {
      toast.add({
        title: "Booking not cancelled",
        description: `The start time has passed. If ${patientName} doesn't come, mark the booking as a no-show.`,
        type: "error",
      });
      return;
    }

    toast.add({
      title: "Booking cancelled",
      description: `${patientName} is no longer in the diary at that time.`,
      type: "success",
    });
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Cancel the booking for {patientName}?</AlertDialogTitle>
        <AlertDialogDescription>
          The time becomes free again. You can&apos;t undo this.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep booking</AlertDialogCancel>
        <AlertDialogAction onClick={handleCancel}>
          Cancel booking
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
