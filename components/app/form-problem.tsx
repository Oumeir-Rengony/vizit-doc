import { CircleAlertIcon } from "lucide-react";

import { Alert, AlertTitle } from "@/components/ui/alert";

/** Says why a form was not saved. Everything typed stays in the form. */
export function FormProblem({ problem }: { problem: string | null }) {
  if (problem === null) return null;

  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>{problem}</AlertTitle>
    </Alert>
  );
}
