"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { blockTime, type NewTimeOff } from "@/lib/diary/bookings";
import type { ActionResult } from "@/lib/diary/types";

import { BlockTimeForm } from "./block-time-form";

type BlockTimeSheetProps = {
  /** The date that the form starts with. */
  day: string;
};

export function BlockTimeSheet({ day }: BlockTimeSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSave(details: NewTimeOff): ActionResult {
    const result = blockTime(details);
    if (result.problem === null) {
      setIsOpen(false);
      toast.add({ title: "Time blocked", type: "success" });
    }
    return result;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        Block time
      </SheetTrigger>
      <FormSheetContent
        title="Block time"
        description="For leave, surgery or time away. You can't add bookings during blocked time."
      >
        <BlockTimeForm
          day={day}
          block={null}
          submitLabel="Block time"
          onSave={handleSave}
        />
      </FormSheetContent>
    </Sheet>
  );
}
