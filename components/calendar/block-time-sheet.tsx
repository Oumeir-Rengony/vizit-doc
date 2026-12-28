"use client";

import { type FormEvent, useState } from "react";

import { DemoNotice } from "@/components/app/demo-notice";
import { FormProblem } from "@/components/app/form-problem";
import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { blockTime } from "@/lib/diary/bookings";
import { getText } from "@/lib/diary/form";

type BlockTimeSheetProps = {
  /** The date that the form starts with. */
  day: string;
};

export function BlockTimeSheet({ day }: BlockTimeSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleBlocked() {
    setIsOpen(false);
    toast.add({ title: "Time blocked", type: "success" });
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        Block time
      </SheetTrigger>
      <FormSheetContent
        title="Block time"
        description="For lunch, leave or surgery. You can't add bookings that start in blocked time."
      >
        <BlockTimeForm day={day} onBlocked={handleBlocked} />
      </FormSheetContent>
    </Sheet>
  );
}

type BlockTimeFormProps = BlockTimeSheetProps & { onBlocked: () => void };

function BlockTimeForm({ day, onBlocked }: BlockTimeFormProps) {
  const [problem, setProblem] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = blockTime({
      day: getText(form, "day"),
      start: getText(form, "start"),
      end: getText(form, "end"),
      reason: getText(form, "reason", 60),
    });

    setProblem(result.problem);
    if (result.problem === null) {
      onBlocked();
    }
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
            required
            defaultValue={day}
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
              defaultValue="12:00"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="block-end">To</FieldLabel>
            <Input
              id="block-end"
              name="end"
              type="time"
              required
              defaultValue="13:00"
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="block-reason">
            Reason, seen only by you
          </FieldLabel>
          <Input id="block-reason" name="reason" maxLength={60} />
        </Field>
        <FormProblem problem={problem} />
        <DemoNotice />
        <Button type="submit" size="lg">
          Block time
        </Button>
      </FieldGroup>
    </form>
  );
}
