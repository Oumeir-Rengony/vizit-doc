"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { findSameName } from "@/lib/diary/patient-names";
import { searchPatients } from "@/lib/diary/patients";
import { useDiary } from "@/lib/diary/store";
import { formatDate } from "@/lib/diary/time";
import type { Patient } from "@/lib/diary/types";

const SHORTEST_SEARCH = 2;
const SUGGESTION_LIMIT = 5;
const UNANSWERED_QUESTION =
  "Pick the patient above, or tick this if it is someone else.";

/** Who a booking is for: a patient with a record, or a new name and number. */
export function PatientPicker() {
  const diary = useDiary();
  // The patients from when the form opened. Otherwise a new patient would be
  // suggested as soon as they are saved, while the form is closing.
  const [patients] = useState(diary.patients);
  const [search, setSearch] = useState("");
  const [pickedPatient, setPickedPatient] = useState<Patient | null>(null);
  const [isSomeoneElse, setIsSomeoneElse] = useState(false);

  // The answer was about the earlier name.
  function handleSearchChange(newSearch: string) {
    setSearch(newSearch);
    setIsSomeoneElse(false);
  }

  function removePickedPatient() {
    setPickedPatient(null);
    handleSearchChange("");
  }

  if (pickedPatient) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-accent p-3">
        <input type="hidden" name="patient" value={pickedPatient.id} />
        <p role="status" className="flex min-w-0 flex-col">
          <span className="text-sm">Booking for</span>
          <span className="font-semibold">{pickedPatient.name}</span>
          <span className="text-sm">{describePatient(pickedPatient)}</span>
        </p>
        <Button
          type="button"
          variant="ghost"
          autoFocus
          onClick={removePickedPatient}
        >
          Change
        </Button>
      </div>
    );
  }

  const isSearching = search.trim().length >= SHORTEST_SEARCH;
  const matches = isSearching ? searchPatients(patients, search) : [];
  const sameNamePatients = findSameName(patients, search);
  const isNameTaken = sameNamePatients.length > 0;
  const suggestions = isNameTaken
    ? sameNamePatients
    : matches.slice(0, SUGGESTION_LIMIT);

  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="booking-name">Patient&apos;s name</FieldLabel>
        <Input
          id="booking-name"
          name="name"
          required
          maxLength={80}
          autoComplete="off"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        <div role="status">
          {suggestions.length > 0 ? (
            <>
              {isNameTaken ? (
                <p className="mb-2 font-semibold">
                  Is this the same {sameNamePatients[0].name}?
                </p>
              ) : (
                <p className="mb-2 text-sm text-muted-foreground">
                  Already a patient? Pick them to keep their history together.
                </p>
              )}
              <ul className="flex flex-col gap-1.5">
                {suggestions.map((patient) => (
                  <PatientSuggestion
                    key={patient.id}
                    patient={patient}
                    onPick={setPickedPatient}
                  />
                ))}
              </ul>
            </>
          ) : null}
        </div>
        {isNameTaken ? (
          <FieldLabel htmlFor="booking-someone-else">
            {/* Relative, so that the message of the browser points here. */}
            <Field orientation="horizontal" className="relative">
              <Checkbox
                id="booking-someone-else"
                name="someone-else"
                value="yes"
                checked={isSomeoneElse}
                onCheckedChange={setIsSomeoneElse}
                // The browser points at the question until it is answered.
                inputRef={(input) => {
                  input?.setCustomValidity(
                    isSomeoneElse ? "" : UNANSWERED_QUESTION,
                  );
                }}
              />
              No, this is someone else
            </Field>
          </FieldLabel>
        ) : null}
      </Field>
      <Field>
        <FieldLabel htmlFor="booking-phone">
          Mobile number, if they have one
        </FieldLabel>
        <Input id="booking-phone" name="phone" type="tel" autoComplete="off" />
      </Field>
    </FieldGroup>
  );
}

type PatientSuggestionProps = {
  patient: Patient;
  onPick: (patient: Patient) => void;
};

function PatientSuggestion({ patient, onPick }: PatientSuggestionProps) {
  return (
    <li>
      <Button
        type="button"
        variant="secondary"
        className="h-auto w-full flex-col items-start gap-0 py-2 whitespace-normal"
        onClick={() => onPick(patient)}
      >
        <span>{patient.name}</span>
        <span className="text-left font-normal">
          {describePatient(patient)}
        </span>
      </Button>
    </li>
  );
}

/** Tells apart patients who share a name. */
function describePatient(patient: Patient): string {
  const birth = patient.dateOfBirth
    ? `Born ${formatDate(patient.dateOfBirth)}`
    : "No date of birth";
  const phone = patient.phone || "no mobile number";
  return `${birth}, ${phone}`;
}
