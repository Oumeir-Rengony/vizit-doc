import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/lib/diary/types";

type AllergyBadgeProps = { allergies: Patient["allergies"] };

/** Only for a patient who has allergies, so that the warning stands out. */
export function AllergyBadge({ allergies }: AllergyBadgeProps) {
  if (!allergies) return null;
  return <Badge variant="allergy">Allergy: {allergies}</Badge>;
}
