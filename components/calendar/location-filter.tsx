"use client";

import { MapPinIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { Clinic } from "@/lib/diary/types";

// An empty value stands for every location, because a select only holds text.
const ALL_LOCATIONS = "";

type LocationFilterProps = {
  clinics: Clinic[];
  /** Null when every location is shown. */
  selectedClinicId: number | null;
  day: string;
  getHref: (day: string, clinicId: number | null) => string;
};

/** Limits the calendar to one location. Hidden when there is only one. */
export function LocationFilter({
  clinics,
  selectedClinicId,
  day,
  getHref,
}: LocationFilterProps) {
  const router = useRouter();
  const activeClinics = clinics.filter((clinic) => clinic.isActive);
  if (activeClinics.length < 2) return null;

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target;
    const clinicId = value === ALL_LOCATIONS ? null : Number(value);
    router.push(getHref(day, clinicId), { scroll: false });
  }

  return (
    <div className="flex items-center gap-2 sm:ml-auto">
      <MapPinIcon aria-hidden className="size-5 text-muted-foreground" />
      <NativeSelect
        aria-label="Filter by location"
        value={selectedClinicId ?? ALL_LOCATIONS}
        onChange={handleChange}
      >
        <NativeSelectOption value={ALL_LOCATIONS}>
          All locations
        </NativeSelectOption>
        {activeClinics.map((clinic) => (
          <NativeSelectOption key={clinic.id} value={clinic.id}>
            {clinic.name}, {clinic.shortName}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

/** The location in the address, or null when it is missing or was removed. */
export function findSelectedClinic(
  clinics: Clinic[],
  locationInAddress: string | null,
): Clinic | null {
  const clinic = clinics.find(
    (candidate) =>
      candidate.isActive && String(candidate.id) === locationInAddress,
  );
  return clinic ?? null;
}
