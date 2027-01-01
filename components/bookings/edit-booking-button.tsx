"use client";

import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Appointment } from "@/lib/diary/types";
import { cn } from "@/lib/utils";

import { openEditBookingSheet } from "./edit-booking-sheet";

type EditBookingButtonProps = {
  appointment: Appointment;
  patientName: string;
  className?: string;
};

export function EditBookingButton({
  appointment,
  patientName,
  className,
}: EditBookingButtonProps) {
  return (
    <Button
      size="sm"
      variant="ghost"
      aria-haspopup="dialog"
      aria-label={`Edit booking for ${patientName}`}
      className={cn("text-primary", className)}
      onClick={() => openEditBookingSheet({ appointment, patientName })}
    >
      <PencilIcon aria-hidden />
      Edit
    </Button>
  );
}
