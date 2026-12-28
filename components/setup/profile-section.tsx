"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { getText } from "@/lib/diary/form";
import { saveProfile } from "@/lib/diary/setup";
import type { Doctor } from "@/lib/diary/types";

import { SetupSection } from "./setup-section";

export function ProfileSection({ doctor }: { doctor: Doctor }) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = saveProfile({
      name: getText(form, "name", 80),
      specialty: getText(form, "specialty", 60),
      councilNumber: getText(form, "council-number", 40),
    });

    setProblem(result.problem);
    if (result.problem === null) {
      toast.add({ title: "Profile saved", type: "success" });
    }
  }

  return (
    <SetupSection id="profile" title="Profile">
      <form onSubmit={handleSubmit} className="w-full">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="doctor-name">
              Your name, as patients see it
            </FieldLabel>
            <Input
              id="doctor-name"
              name="name"
              required
              maxLength={80}
              defaultValue={doctor.name}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
            <Field>
              <FieldLabel htmlFor="doctor-specialty">Specialty</FieldLabel>
              <Input
                id="doctor-specialty"
                name="specialty"
                required
                maxLength={60}
                defaultValue={doctor.specialty}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="doctor-council-number">
                Council registration number
              </FieldLabel>
              <Input
                id="doctor-council-number"
                name="council-number"
                required
                maxLength={40}
                defaultValue={doctor.councilNumber}
              />
            </Field>
          </div>
          <FormProblem problem={problem} />
          <DemoNotice />
          <Button type="submit" className="self-start">
            Save profile
          </Button>
        </FieldGroup>
      </form>
    </SetupSection>
  );
}
