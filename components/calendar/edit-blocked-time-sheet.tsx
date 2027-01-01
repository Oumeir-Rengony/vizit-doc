"use client";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { createSheetHandle, Sheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { changeBlockedTime, type NewTimeOff } from "@/lib/diary/bookings";
import { getDay } from "@/lib/diary/time";
import type { ActionResult, TimeOff } from "@/lib/diary/types";

import { BlockTimeForm } from "./block-time-form";

const sheetHandle = createSheetHandle<TimeOff>();

export function openEditBlockedTimeSheet(block: TimeOff) {
  sheetHandle.openWithPayload(block);
}

/**
 * The week renders this once, outside the calendar and the list. Moving blocked
 * time can take it out of the week, and would take the sheet with it.
 */
export function EditBlockedTimeSheet() {
  return (
    <Sheet handle={sheetHandle}>
      {({ payload: block }) => (
        <FormSheetContent
          title="Edit blocked time"
          description="Change the date, the times or the reason."
        >
          {block ? (
            // Another block must not start with the details of the last one.
            <EditBlockedTimeForm key={block.id} block={block} />
          ) : null}
        </FormSheetContent>
      )}
    </Sheet>
  );
}

function EditBlockedTimeForm({ block }: { block: TimeOff }) {
  function handleSave(details: NewTimeOff): ActionResult {
    const result = changeBlockedTime(block.id, details);
    if (result.problem === null) {
      sheetHandle.close();
      toast.add({ title: "Blocked time saved", type: "success" });
    }
    return result;
  }

  return (
    <BlockTimeForm
      day={getDay(block.startsAt)}
      block={block}
      submitLabel="Save blocked time"
      onSave={handleSave}
    />
  );
}
