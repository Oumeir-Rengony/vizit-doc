"use client";

import { MapPinIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";

import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { Location } from "@/lib/diary/types";

// An empty value stands for every location, because a select only holds text.
const ALL_LOCATIONS = "";

type LocationFilterProps = {
  locations: Location[];
  /** Null when every location is shown. */
  selectedLocationId: number | null;
  day: string;
  getHref: (day: string, locationId: number | null) => string;
};

/** Limits the calendar to one location. Hidden when there is only one. */
export function LocationFilter({
  locations,
  selectedLocationId,
  day,
  getHref,
}: LocationFilterProps) {
  const router = useRouter();
  const activeLocations = locations.filter((location) => location.isActive);
  if (activeLocations.length < 2) return null;

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target;
    const locationId = value === ALL_LOCATIONS ? null : Number(value);
    router.push(getHref(day, locationId), { scroll: false });
  }

  return (
    <div className="flex items-center gap-2 sm:ml-auto">
      <MapPinIcon aria-hidden className="size-5 text-muted-foreground" />
      <NativeSelect
        aria-label="Filter by location"
        value={selectedLocationId ?? ALL_LOCATIONS}
        onChange={handleChange}
      >
        <NativeSelectOption value={ALL_LOCATIONS}>
          All locations
        </NativeSelectOption>
        {activeLocations.map((location) => (
          <NativeSelectOption key={location.id} value={location.id}>
            {location.name}, {location.shortName}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

/** The location in the address, or null when it is missing or was removed. */
export function findSelectedLocation(
  locations: Location[],
  locationInAddress: string | null,
): Location | null {
  const location = locations.find(
    (candidate) =>
      candidate.isActive && String(candidate.id) === locationInAddress,
  );
  return location ?? null;
}
