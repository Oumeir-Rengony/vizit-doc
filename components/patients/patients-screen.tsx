"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { useNow } from "@/lib/diary/clock";
import { searchPatients } from "@/lib/diary/patients";
import { useDiary } from "@/lib/diary/store";
import { getDay } from "@/lib/diary/time";
import { getSeenDates } from "@/lib/diary/visits";

import { AddPatientSheet } from "./add-patient-sheet";
import { PatientRow } from "./patient-row";

export function PatientsScreen() {
  const diary = useDiary();
  const now = useNow();
  const [search, setSearch] = useState("");

  const today = getDay(now);
  const patients = searchPatients(diary.patients, search);
  const seenDates = getSeenDates(diary, now);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-title">Patients</h1>
        <AddPatientSheet />
      </header>

      <div role="search" className="relative max-w-xl">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Search by name or mobile number"
          placeholder="Name or mobile number"
          className="pl-11"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <p role="status" className="text-sm text-muted-foreground">
        {describeCount(patients.length, search)}
      </p>

      {patients.length === 0 ? (
        <Empty className="bg-card">
          <EmptyHeader>
            <EmptyTitle>Nobody matches “{search.trim()}”</EmptyTitle>
            <EmptyDescription>
              Check the spelling, or try part of the name or number.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => setSearch("")}>
              Show everyone
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul>
          {patients.map((patient) => {
            const dates = seenDates.get(patient.id);
            return (
              <PatientRow
                key={patient.id}
                patient={patient}
                lastSeenAt={dates?.lastSeenAt ?? null}
                nextVisitAt={dates?.nextVisitAt ?? null}
                today={today}
              />
            );
          })}
        </ul>
      )}
    </div>
  );
}

function describeCount(count: number, search: string): string {
  const people = count === 1 ? "1 patient" : `${count} patients`;
  if (search.trim() === "") return `${people}.`;
  return `${people} found.`;
}
