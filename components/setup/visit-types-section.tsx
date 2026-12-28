"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { getInteger, getText } from "@/lib/diary/form";
import { removeVisitType, saveVisitType } from "@/lib/diary/setup";
import type { VisitType } from "@/lib/diary/types";

import { SetupSection } from "./setup-section";

export function VisitTypesSection({ visitTypes }: { visitTypes: VisitType[] }) {
  const activeVisitTypes = visitTypes.filter((visitType) => visitType.isActive);

  return (
    <SetupSection id="visits" title="Visits and fees">
      <p>The first one is selected when you add a booking.</p>
      <DemoNotice />
      <ul className="w-full">
        {activeVisitTypes.map((visitType) => (
          <li key={visitType.id} className="border-t py-4">
            <VisitTypeForm visitType={visitType} />
          </li>
        ))}
        <li className="border-t py-4">
          <VisitTypeForm visitType={null} />
        </li>
      </ul>
    </SetupSection>
  );
}

type VisitTypeFormProps = {
  /** Null for the empty row that adds a new visit. */
  visitType: VisitType | null;
};

function VisitTypeForm({ visitType }: VisitTypeFormProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const idPrefix = visitType ? `visit-type-${visitType.id}` : "new-visit-type";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = getText(form, "name", 60);
    const visitTypeId = visitType ? visitType.id : null;
    const result = saveVisitType(visitTypeId, {
      name,
      minutes: getInteger(form, "minutes"),
      feeInRupees: getInteger(form, "fee"),
    });

    setProblem(result.problem);
    if (result.problem !== null) return;

    if (visitType) {
      toast.add({ title: `${name} saved`, type: "success" });
    } else {
      formElement.reset();
      toast.add({ title: `${name} added`, type: "success" });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_6rem_7rem_11rem]">
        <Field className="col-span-2 sm:col-span-1">
          <FieldLabel htmlFor={`${idPrefix}-name`}>
            {visitType ? "Visit" : "New visit"}
          </FieldLabel>
          <Input
            id={`${idPrefix}-name`}
            name="name"
            required
            maxLength={60}
            defaultValue={visitType?.name}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-minutes`}>Minutes</FieldLabel>
          <Input
            id={`${idPrefix}-minutes`}
            name="minutes"
            type="number"
            min={5}
            max={240}
            step={5}
            required
            defaultValue={visitType?.minutes ?? 30}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-fee`}>Fee, Rs</FieldLabel>
          <Input
            id={`${idPrefix}-fee`}
            name="fee"
            type="number"
            min={0}
            required
            defaultValue={visitType?.feeInRupees}
          />
        </Field>
        <div className="col-span-2 flex gap-1 sm:col-span-1">
          <Button type="submit" variant="outline">
            {visitType ? "Save" : "Add visit"}
          </Button>
          {visitType ? (
            <Button
              type="button"
              variant="ghost"
              aria-label={`Remove ${visitType.name}`}
              onClick={() => removeVisitType(visitType.id)}
            >
              Remove
            </Button>
          ) : null}
        </div>
      </div>
      <FormProblem problem={problem} />
    </form>
  );
}
