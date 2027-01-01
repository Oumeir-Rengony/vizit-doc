"use client";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { TimeOff } from "@/lib/diary/types";

import { BlockedTimeActions } from "./blocked-time-actions";
import { getPositionOfTimes } from "./calendar-scale";

type CalendarBlockedTimeProps = {
  block: TimeOff;
  today: string;
};

/** Blocked time in the calendar. Pressing it opens the actions beside it. */
export function CalendarBlockedTime({
  block,
  today,
}: CalendarBlockedTimeProps) {
  const { startsAt, endsAt, reason } = block;
  const times = `${getTimeOfDay(startsAt)} to ${getTimeOfDay(endsAt)}`;

  return (
    <Popover>
      <PopoverTrigger
        className="blocked-stripes absolute inset-x-0 flex cursor-pointer items-start overflow-hidden px-2 text-left text-sm md:text-xs outline-none hover:underline focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring data-popup-open:z-10 data-popup-open:ring-3 data-popup-open:ring-foreground"
        style={getPositionOfTimes(startsAt, endsAt)}
      >
        {reason || "Blocked"}
        <span className="sr-only">, blocked {times}</span>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-1rem)] gap-3 p-4 text-base"
      >
        <div>
          <PopoverTitle className="type-subheading">
            {reason || "Blocked time"}
          </PopoverTitle>
          <PopoverDescription>
            {formatLongDay(getDay(startsAt))}, {times}
          </PopoverDescription>
        </div>
        <div className="-mx-2 border-t pt-3">
          <BlockedTimeActions block={block} today={today} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
