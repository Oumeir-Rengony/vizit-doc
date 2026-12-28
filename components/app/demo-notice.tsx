import { TriangleAlertIcon } from "lucide-react";

/** Goes just above the button of a form, because a form can cover the demo bar. */
export function DemoNotice() {
  return (
    <p className="flex w-full items-start gap-2.5 rounded-lg bg-foreground px-3 py-2.5 text-sm text-background">
      <TriangleAlertIcon aria-hidden className="mt-px size-5 shrink-0" />
      <span>
        <strong className="font-bold">Demo: this won&apos;t be saved.</strong>{" "}
        It disappears when you reload.
      </span>
    </p>
  );
}
