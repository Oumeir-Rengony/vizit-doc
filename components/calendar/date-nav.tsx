"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { DayCalendarPopup } from "@/components/app/day-calendar-popup";
import { Button, buttonVariants } from "@/components/ui/button";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DateNavProps = {
  /** What one step covers. Used in the names of the buttons. */
  period: "day" | "week";
  title: string;
  /** How far away it is, such as "Next week". */
  distance: string;
  previousHref: string;
  nextHref: string;
  todayHref: string;
  /** The day that the date picker starts with. */
  day: string;
  getHref: (day: string) => string;
};

/** Previous, next, today and date picker. */
export function DateNav({
  period,
  title,
  distance,
  previousHref,
  nextHref,
  todayHref,
  day,
  getHref,
}: DateNavProps) {
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const hasModifier =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (hasModifier) return;

      // Arrow keys already do something in forms and in the scrolling calendar.
      const target = event.target as HTMLElement;
      const isPageOrNav =
        target === document.body || target.closest("[data-date-nav]") !== null;
      if (!isPageOrNav) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        router.push(previousHref, { scroll: false });
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        router.push(nextHref, { scroll: false });
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [router, previousHref, nextHref]);

  return (
    <div
      data-date-nav
      role="group"
      aria-label={`Choose a ${period}`}
      className="flex flex-wrap items-center gap-x-4 gap-y-3"
    >
      <div className="flex gap-2">
        <Link
          href={previousHref}
          scroll={false}
          aria-label={`Previous ${period}`}
          aria-keyshortcuts="ArrowLeft"
          className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
        >
          <ChevronLeftIcon />
        </Link>
        <Link
          href={nextHref}
          scroll={false}
          aria-label={`Next ${period}`}
          aria-keyshortcuts="ArrowRight"
          className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
        >
          <ChevronRightIcon />
        </Link>
      </div>
      <div
        aria-live="polite"
        className="order-first w-full sm:order-none sm:w-auto sm:flex-1"
      >
        <h1 className="type-heading">{title}</h1>
        <p className="text-sm text-muted-foreground">{distance}</p>
      </div>
      <Link
        href={todayHref}
        scroll={false}
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Today
      </Link>
      <DateJump day={day} getHref={getHref} />
    </div>
  );
}

type DateJumpProps = {
  day: string;
  getHref: (day: string) => string;
};

/** Goes straight to the picked date. */
function DateJump({ day, getHref }: DateJumpProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  function handlePick(pickedDay: string) {
    setIsOpen(false);
    router.push(getHref(pickedDay), { scroll: false });
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        Pick a date
      </PopoverTrigger>
      <DayCalendarPopup align="end" day={day} onPick={handlePick} />
    </Popover>
  );
}
