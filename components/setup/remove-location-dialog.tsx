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
import { removeLocation } from "@/lib/diary/setup";
import type { Location } from "@/lib/diary/types";

const dialogHandle = createAlertDialogHandle<Location>();

export function openRemoveLocationDialog(location: Location) {
  dialogHandle.openWithPayload(location);
}

/**
 * Setup renders this once, outside the list of locations. Removing a location
 * takes it out of the list, and would take the dialog with it.
 */
export function RemoveLocationDialog() {
  return (
    <AlertDialog handle={dialogHandle}>
      {({ payload: location }) =>
        location ? <RemoveLocationContent location={location} /> : null
      }
    </AlertDialog>
  );
}

function RemoveLocationContent({ location }: { location: Location }) {
  function handleRemove() {
    dialogHandle.close();
    removeLocation(location.id);
    toast.add({ title: `${location.name} removed`, type: "success" });
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Remove {location.name}?</AlertDialogTitle>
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
