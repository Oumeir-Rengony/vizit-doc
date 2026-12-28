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
import { deleteConsultation } from "@/lib/diary/patients";

type DeleteConsultationProps = {
  consultationId: number;
  date: string;
};

export function DeleteConsultation({
  consultationId,
  date,
}: DeleteConsultationProps) {
  function handleDelete() {
    deleteConsultation(consultationId);
    toast.add({ title: "Consultation deleted", type: "success" });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button size="sm" variant="destructive" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Delete the consultation from {date}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This removes the issue, diagnosis and medication. You can&apos;t
            undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep consultation</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            Delete consultation
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
