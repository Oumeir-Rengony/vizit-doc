import { buttonVariants } from "@/components/ui/button";
import { WHATSAPP_HREF } from "@/lib/contact";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./whatsapp-icon";

export function WhatsAppButton({ className }: { className?: string }) {
  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant: "whatsapp" }), className)}
    >
      <WhatsAppIcon />
      Chat on WhatsApp
    </a>
  );
}
