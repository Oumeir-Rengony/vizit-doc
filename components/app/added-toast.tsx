import { toast } from "@/components/ui/toast";

import { WhatsAppButton } from "./whatsapp-button";

const INVITATION_TIME_MS = 15_000;

// Shown once until the page is reloaded, so that it does not nag.
let hasInvited = false;

/** Confirms something was added. The first time, it also invites the doctor to get in touch. */
export function showAddedToast(title: string, description?: string) {
  if (hasInvited) {
    toast.add({ title, description, type: "success" });
    return;
  }

  hasInvited = true;
  toast.add({
    title,
    description: <Invitation description={description} />,
    type: "success",
    timeout: INVITATION_TIME_MS,
  });
}

function Invitation({ description }: { description?: string }) {
  return (
    <>
      {description}
      <span className="mt-2 mb-2.5 block font-semibold text-foreground">
        Want this for your real patients?
      </span>
      <WhatsAppButton />
    </>
  );
}
