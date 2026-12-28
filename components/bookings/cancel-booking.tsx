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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { changeStatus } from "@/lib/diary/bookings";

type CancelBookingProps = {
  appointmentId: number;
  patientName: string;
};

export function CancelBooking({
  appointmentId,
  patientName,
}: CancelBookingProps) {
  function handleCancel() {
    changeStatus(appointmentId, "cancelled");
    toast.add({
      title: "Booking cancelled",
      description: `${patientName} is no longer in the diary at that time.`,
      type: "success",
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button size="sm" variant="ghost" />}>
        Cancel booking
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Cancel the booking for {patientName}?
          </AlertDialogTitle>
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
    </AlertDialog>
  );
}
