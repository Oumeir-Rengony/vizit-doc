"use client";

import type { ChangeEvent } from "react";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { toast } from "@/components/ui/toast";
import { changeBookingClinic } from "@/lib/diary/bookings";
import { useDiary } from "@/lib/diary/store";
import type { Clinic } from "@/lib/diary/types";

type VisitLocationProps = {
  appointmentId: number;
  clinic: Clinic;
  /** False once the visit has started, because it can no longer move. */
  canChange: boolean;
};

/** The location of a booking, which can change until the visit starts. */
export function VisitLocation({
  appointmentId,
  clinic,
  canChange,
}: VisitLocationProps) {
  const { clinics } = useDiary();

  // A removed location stays in the list while a booking still uses it.
  const options = clinics.filter(
    (candidate) => candidate.isActive || candidate.id === clinic.id,
  );
  if (!canChange || options.length < 2) return clinic.name;

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const clinicId = Number(event.target.value);
    const newClinic = options.find((candidate) => candidate.id === clinicId);
    if (!newClinic) return;

    changeBookingClinic(appointmentId, clinicId);
    toast.add({
      title: "Location changed",
      description: `The booking is now at ${newClinic.name}. Remember to tell the patient.`,
      type: "success",
    });
  }

  return (
    <NativeSelect
      aria-label="Location"
      className="w-full"
      value={clinic.id}
      onChange={handleChange}
    >
      {options.map((option) => (
        <NativeSelectOption key={option.id} value={option.id}>
          {option.name}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}
