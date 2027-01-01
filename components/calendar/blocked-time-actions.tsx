"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import {
  changeBlockedTime,
  type NewTimeOff,
  unblockTime,
} from "@/lib/diary/bookings";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { ActionResult, TimeOff } from "@/lib/diary/types";

import { BlockTimeForm } from "./block-time-form";

type BlockedTimeActionsProps = {
  block: TimeOff;
  today: string;
};

/** The buttons that change or remove blocked time. */
export function BlockedTimeActions({ block, today }: BlockedTimeActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const day = getDay(block.startsAt);
  const description = `${formatLongDay(day)}, ${getTimeOfDay(block.startsAt)} to ${getTimeOfDay(block.endsAt)}`;
  const canEdit = day >= today;

  function handleSave(details: NewTimeOff): ActionResult {
    const result = changeBlockedTime(block.id, details);
    if (result.problem === null) {
      setIsOpen(false);
      toast.add({ title: "Blocked time saved", type: "success" });
    }
    return result;
  }

  function handleRemove() {
    unblockTime(block.id);
    toast.add({ title: "Blocked time removed", type: "success" });
  }

  return (
    <div className="flex gap-1">
      {canEdit ? (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger
            render={
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Edit blocked time, ${description}`}
              />
            }
          >
            Edit
          </SheetTrigger>
          <FormSheetContent
            title="Edit blocked time"
            description="Change the date, the times or the reason."
          >
            <BlockTimeForm
              day={day}
              block={block}
              submitLabel="Save blocked time"
              onSave={handleSave}
            />
          </FormSheetContent>
        </Sheet>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        aria-label={`Remove blocked time, ${description}`}
        onClick={handleRemove}
      >
        Remove
      </Button>
    </div>
  );
}
