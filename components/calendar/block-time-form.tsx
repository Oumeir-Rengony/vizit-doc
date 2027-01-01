"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { NewTimeOff } from "@/lib/diary/bookings";
import { useNow } from "@/lib/diary/clock";
import { getText } from "@/lib/diary/form";
import { getDay, getTimeOfDay } from "@/lib/diary/time";
import type { ActionResult, TimeOff } from "@/lib/diary/types";

type BlockTimeFormProps = {
  /** The date that the form starts with. */
  day: string;
  /** The blocked time to edit. Null to block new time. */
  block: TimeOff | null;
  submitLabel: string;
  onSave: (details: NewTimeOff) => ActionResult;
};

export function BlockTimeForm({
  day,
  block,
  submitLabel,
  onSave,
}: BlockTimeFormProps) {
  const today = getDay(useNow());
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = onSave({
      day: getText(form, "day"),
      start: getText(form, "start"),
      end: getText(form, "end"),
      reason: getText(form, "reason", 60),
    });
    setProblem(result.problem);
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="block-day">Date</FieldLabel>
          <Input
            id="block-day"
            name="day"
            type="date"
            min={today}
            required
            // The calendar can be open on a past date, which cannot be blocked.
            defaultValue={day < today ? today : day}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="block-start">From</FieldLabel>
            <Input
              id="block-start"
              name="start"
              type="time"
              required
              defaultValue={block ? getTimeOfDay(block.startsAt) : ""}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="block-end">To</FieldLabel>
            <Input
              id="block-end"
              name="end"
              type="time"
              required
              defaultValue={block ? getTimeOfDay(block.endsAt) : ""}
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="block-reason">
            Reason, seen only by you
          </FieldLabel>
          <Input
            id="block-reason"
            name="reason"
            maxLength={60}
            defaultValue={block ? block.reason : ""}
          />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
}
