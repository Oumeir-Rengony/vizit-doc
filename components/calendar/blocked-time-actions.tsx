"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { unblockTime } from "@/lib/diary/bookings";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { TimeOff } from "@/lib/diary/types";

import { openEditBlockedTimeSheet } from "./edit-blocked-time-sheet";

type BlockedTimeActionsProps = {
  block: TimeOff;
  today: string;
};

/** The buttons that change or remove blocked time. */
export function BlockedTimeActions({ block, today }: BlockedTimeActionsProps) {
  const day = getDay(block.startsAt);
  const description = `${formatLongDay(day)}, ${getTimeOfDay(block.startsAt)} to ${getTimeOfDay(block.endsAt)}`;
  const canEdit = day >= today;

  function handleRemove() {
    unblockTime(block.id);
    toast.add({ title: "Blocked time removed", type: "success" });
  }

  return (
    <div className="flex gap-1">
      {canEdit ? (
        <Button
          size="sm"
          variant="ghost"
          aria-haspopup="dialog"
          aria-label={`Edit blocked time, ${description}`}
          onClick={() => openEditBlockedTimeSheet(block)}
        >
          Edit
        </Button>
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
