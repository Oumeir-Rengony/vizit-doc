import { Badge } from "@/components/ui/badge";

export function AllergyBadge({ allergies }: { allergies: string }) {
  if (allergies === "") return null;
  return <Badge variant="allergy">Allergy: {allergies}</Badge>;
}
