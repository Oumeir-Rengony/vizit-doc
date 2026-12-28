import type { ReactNode } from "react";

import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type FormSheetContentProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** The panel that every form of the app opens in. */
export function FormSheetContent({
  title,
  description,
  children,
}: FormSheetContentProps) {
  return (
    <SheetContent className="gap-0">
      <SheetHeader>
        <SheetTitle>{title}</SheetTitle>
        <SheetDescription>{description}</SheetDescription>
      </SheetHeader>
      <div className="overflow-y-auto px-5 pt-2 pb-6">{children}</div>
    </SheetContent>
  );
}
