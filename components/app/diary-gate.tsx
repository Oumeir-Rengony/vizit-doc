"use client";

import { type ReactNode, Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useDiaryWhenReady } from "@/lib/diary/store";

/** Shows the screen once the diary is ready in the browser. */
export function DiaryGate({ children }: { children: ReactNode }) {
  const diary = useDiaryWhenReady();
  if (diary === null) return <ScreenSkeleton />;

  // The calendar and patient screens read the address, which needs Suspense.
  return <Suspense fallback={<ScreenSkeleton />}>{children}</Suspense>;
}

function ScreenSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Opening the diary</span>
      <Skeleton className="h-12 w-72 max-w-full" />
      <Skeleton className="h-6 w-56" />
      <Skeleton className="mt-6 h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
