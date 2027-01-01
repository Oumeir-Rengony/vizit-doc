"use client";

import { useDiary } from "@/lib/diary/store";

import { HoursSection } from "./hours-section";
import { LocationsSection } from "./locations-section";
import { ProfileSection } from "./profile-section";
import { VisitTypesSection } from "./visit-types-section";

export function SetupScreen() {
  const { doctor, locations, workingHours, visitTypes } = useDiary();

  return (
    <div className="flex max-w-3xl flex-col gap-12">
      <h1 className="type-title">Setup</h1>
      <LocationsSection locations={locations} />
      <HoursSection workingHours={workingHours} locations={locations} />
      <VisitTypesSection visitTypes={visitTypes} />
      <ProfileSection doctor={doctor} />
    </div>
  );
}
