import { TriangleAlertIcon } from "lucide-react";

/** Stays in view while scrolling, so nobody mistakes the demo for a real diary. */
export function DemoBar() {
  return (
    <aside
      aria-label="About this demo"
      className="sticky top-0 z-30 flex items-start gap-3 bg-foreground px-4 py-2.5 text-background sm:px-8"
    >
      <TriangleAlertIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p className="text-sm">
        <strong className="text-base font-bold">
          Demo only. Don&apos;t enter real patient details.
        </strong>{" "}
        {/* On a phone the bar must stay small. The forms say this too. */}
        <span className="hidden sm:inline">
          Nothing is saved or sent. Changes disappear when you reload.
        </span>
      </p>
    </aside>
  );
}
