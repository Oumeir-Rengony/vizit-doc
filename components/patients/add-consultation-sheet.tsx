"use client";

import { useState } from "react";

import { FormSheetContent } from "@/components/app/form-sheet-content";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { addConsultation } from "@/lib/diary/patients";
import type { ActionResult, ConsultationDetails } from "@/lib/diary/types";

import { ConsultationForm } from "./consultation-form";

/** For a patient who was seen, or called, without a booking. */
export function AddConsultationSheet({ patientId }: { patientId: number }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSave(details: ConsultationDetails): ActionResult {
    const target = { patientId, appointmentId: null, seenAt: Date.now() };
    const result = addConsultation(target, details, null);
    if (result.problem === null) {
      setIsOpen(false);
      toast.add({ title: "Consultation saved", type: "success" });
    }
    return result;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button />}>Add a consultation</SheetTrigger>
      <FormSheetContent
        title="Add a consultation"
        description="For a patient seen without a booking. To write up a booked visit, use its entry in the history."
      >
        <ConsultationForm
          idPrefix="new"
          appointment={null}
          onSave={handleSave}
          onCancel={() => setIsOpen(false)}
        />
      </FormSheetContent>
    </Sheet>
  );
}
