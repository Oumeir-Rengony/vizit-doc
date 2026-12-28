"use client";

import { useDiary } from "@/lib/diary/store";

import { ClinicsSection } from "./clinics-section";
import { HoursSection } from "./hours-section";
import { ProfileSection } from "./profile-section";
import { VisitTypesSection } from "./visit-types-section";

export function SetupScreen() {
  const { doctor, clinics, workingHours, visitTypes } = useDiary();

  return (
    <div className="flex max-w-3xl flex-col gap-12">
      <h1 className="type-title">Setup</h1>
      <ClinicsSection clinics={clinics} />
      <HoursSection workingHours={workingHours} clinics={clinics} />
      <VisitTypesSection visitTypes={visitTypes} />
      <ProfileSection doctor={doctor} />
    </div>
  );
}
