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
import { removeClinic } from "@/lib/diary/setup";
import type { Clinic } from "@/lib/diary/types";

const dialogHandle = createAlertDialogHandle<Clinic>();

export function openRemoveClinicDialog(clinic: Clinic) {
  dialogHandle.openWithPayload(clinic);
}

/**
 * Setup renders this once, outside the list of locations. Removing a location
 * takes it out of the list, and would take the dialog with it.
 */
export function RemoveClinicDialog() {
  return (
    <AlertDialog handle={dialogHandle}>
      {({ payload: clinic }) =>
        clinic ? <RemoveClinicContent clinic={clinic} /> : null
      }
    </AlertDialog>
  );
}

function RemoveClinicContent({ clinic }: { clinic: Clinic }) {
  function handleRemove() {
    dialogHandle.close();
    removeClinic(clinic.id);
    toast.add({ title: `${clinic.name} removed`, type: "success" });
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Remove {clinic.name}?</AlertDialogTitle>
        <AlertDialogDescription>
          The working hours you usually spend there are removed too. Bookings
          stay in the calendar. Press one there to change its location.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep location</AlertDialogCancel>
        <AlertDialogAction onClick={handleRemove}>
          Remove location
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
