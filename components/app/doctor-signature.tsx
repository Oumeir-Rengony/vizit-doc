"use client";

import { useDiaryWhenReady } from "@/lib/diary/store";

export function DoctorSignature() {
  const diary = useDiaryWhenReady();
  if (diary === null) return null;

  return (
    <p className="hidden flex-col border-t px-3 pt-4 lg:flex">
      <span className="font-semibold">{diary.doctor.name}</span>
      <span className="text-sm text-muted-foreground">
        {diary.doctor.specialty}
      </span>
    </p>
  );
}
