import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="type-title">This page does not exist</h1>
      <p>Check the address, or start again from today&apos;s patients.</p>
      <Link href="/" className={cn(buttonVariants())}>
        Go to Home
      </Link>
    </div>
  );
}
