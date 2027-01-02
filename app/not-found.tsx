import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:px-8">
      <h1 className="type-title">This page does not exist</h1>
      <p>Check the address, or start again from the calendar.</p>
      <Link href="/" className={cn(buttonVariants())}>
        Go to the calendar
      </Link>
    </main>
  );
}
