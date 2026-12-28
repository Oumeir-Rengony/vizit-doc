import { Badge } from "@/components/ui/badge";
import type { VisitTiming } from "@/lib/diary/status";
import type { AppointmentStatus } from "@/lib/diary/types";

type StatusBadgeProps = {
  status: AppointmentStatus;
  timing: VisitTiming;
};

export function StatusBadge({ status, timing }: StatusBadgeProps) {
  if (status === "arrived") return <Badge variant="waiting">Arrived</Badge>;
  if (status === "completed") return <Badge variant="finished">Finished</Badge>;
  if (status === "no_show") return <Badge variant="missed">No-show</Badge>;

  // Still booked after its start time, so "Upcoming" would be wrong.
  const hasStarted = timing === "started" || timing === "earlier_day";
  if (hasStarted) return <Badge variant="late">Not arrived</Badge>;
  return <Badge variant="upcoming">Upcoming</Badge>;
}
