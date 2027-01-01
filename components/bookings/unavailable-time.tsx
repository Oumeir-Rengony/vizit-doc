import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { describeBreaks } from "@/lib/diary/schedule";
import { formatLongDay, getDay, getTimeOfDay } from "@/lib/diary/time";
import type { Break, TimeOff } from "@/lib/diary/types";

type UnavailableTimeProps = {
  /** The breaks and blocked time that the booking would overlap. */
  breaks: Break[];
  timeOff: TimeOff[];
  onUnblock: (timeOffId: number) => void;
};

/** Says why the chosen time cannot be booked, and how to free it. */
export function UnavailableTime({
  breaks,
  timeOff,
  onUnblock,
}: UnavailableTimeProps) {
  return (
    <>
      {timeOff.map((block) => (
        <BlockedTimeAlert key={block.id} block={block} onUnblock={onUnblock} />
      ))}
      {breaks.length > 0 ? (
        <Alert variant="warning">
          <AlertTitle>This is during your break</AlertTitle>
          <AlertDescription>
            {describeBreaks(breaks)}. Pick a different time, or change your
            weekly hours in <Link href="/setup">Setup</Link> first.
          </AlertDescription>
        </Alert>
      ) : null}
    </>
  );
}

type BlockedTimeAlertProps = {
  block: TimeOff;
  onUnblock: (timeOffId: number) => void;
};

function BlockedTimeAlert({ block, onUnblock }: BlockedTimeAlertProps) {
  const { id, startsAt, endsAt, reason } = block;

  return (
    <Alert variant="warning">
      <AlertTitle>You blocked this time</AlertTitle>
      <AlertDescription>
        <p>
          {formatLongDay(getDay(startsAt))}, {getTimeOfDay(startsAt)} to{" "}
          {getTimeOfDay(endsAt)}
          {reason ? `, ${reason}` : null}. Pick a different time, or remove the
          blocked time first.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onUnblock(id)}
        >
          Remove blocked time
        </Button>
      </AlertDescription>
    </Alert>
  );
}
