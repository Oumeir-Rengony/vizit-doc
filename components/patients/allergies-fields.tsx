"use client";

import { useState } from "react";

import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { getText } from "@/lib/diary/form";
import type { Patient } from "@/lib/diary/types";

const MAX_LENGTH = 500;

const CHOICES = [
  { value: "has_allergies", label: "Has allergies" },
  { value: "none_known", label: "No known allergies" },
  { value: "not_asked", label: "Not asked yet" },
];

function getChoice(allergies: Patient["allergies"]): string {
  if (allergies === null) return "not_asked";
  if (allergies === "") return "none_known";
  return "has_allergies";
}

type AllergiesFieldsProps = { allergies: Patient["allergies"] };

export function AllergiesFields({ allergies }: AllergiesFieldsProps) {
  const [choice, setChoice] = useState(getChoice(allergies));

  return (
    <FieldSet>
      <FieldLegend id="summary-allergies" variant="label">
        Allergies
      </FieldLegend>
      <RadioGroup
        name="allergy-choice"
        aria-labelledby="summary-allergies"
        value={choice}
        onValueChange={setChoice}
      >
        {CHOICES.map(({ value, label }) => (
          <FieldLabel key={value} htmlFor={`allergies-${value}`}>
            <Field orientation="horizontal">
              <RadioGroupItem id={`allergies-${value}`} value={value} />
              {label}
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      {/* Hidden, not removed, so a change of mind does not lose the text. */}
      <Field hidden={choice !== "has_allergies"}>
        <FieldLabel htmlFor="allergies-text">
          What they are allergic to
        </FieldLabel>
        <Textarea
          id="allergies-text"
          name="allergies"
          maxLength={MAX_LENGTH}
          defaultValue={allergies ?? ""}
        />
      </Field>
    </FieldSet>
  );
}

type AllergiesAnswer =
  | { problem: string }
  | { problem: null; allergies: Patient["allergies"] };

export function readAllergies(form: FormData): AllergiesAnswer {
  const choice = getText(form, "allergy-choice");
  if (choice === "none_known") return { problem: null, allergies: "" };
  if (choice !== "has_allergies") return { problem: null, allergies: null };

  const allergies = getText(form, "allergies", MAX_LENGTH);
  // Saving a blank would claim that there are no known allergies.
  if (allergies === "") {
    return {
      problem: "Write what they are allergic to, or choose another answer.",
    };
  }
  return { problem: null, allergies };
}
