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
import { deleteConsultation } from "@/lib/diary/patients";

type ConsultationToDelete = { consultationId: number; date: string };

const dialogHandle = createAlertDialogHandle<ConsultationToDelete>();

export function openDeleteConsultationDialog(
  consultation: ConsultationToDelete,
) {
  dialogHandle.openWithPayload(consultation);
}

/**
 * The patient's record renders this once, outside the history. Deleting a
 * consultation changes its entry, and would take the dialog with it.
 */
export function DeleteConsultationDialog() {
  return (
    <AlertDialog handle={dialogHandle}>
      {({ payload: consultation }) =>
        consultation ? <DeleteConsultationContent {...consultation} /> : null
      }
    </AlertDialog>
  );
}

function DeleteConsultationContent({
  consultationId,
  date,
}: ConsultationToDelete) {
  function handleDelete() {
    dialogHandle.close();
    const wasDeleted = deleteConsultation(consultationId);
    if (wasDeleted) {
      toast.add({ title: "Consultation deleted", type: "success" });
    } else {
      toast.add({
        title: "Consultation not deleted",
        description: "It is locked now, so it stays in the history.",
        type: "error",
      });
    }
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete the consultation from {date}?</AlertDialogTitle>
        <AlertDialogDescription>
          This removes the issue, diagnosis and medication. You can&apos;t undo
          this.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep consultation</AlertDialogCancel>
        <AlertDialogAction variant="destructive" onClick={handleDelete}>
          Delete consultation
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
