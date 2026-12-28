import { Separator } from "@/components/ui/separator";
import { CONTACT_NUMBER, WHATSAPP_HREF } from "@/lib/contact";

import { WhatsAppButton } from "./whatsapp-button";

export function ContactFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-8">
      <Separator />
      {/* The sidebar of a large screen has the contact card instead. */}
      <div className="flex flex-col items-start gap-3 pt-5 lg:hidden">
        <p className="type-subheading">Made for doctors in Mauritius</p>
        <p className="text-sm">
          Bookings and patient history in one place. Message me and I&apos;ll
          help you start.
        </p>
        <WhatsAppButton />
      </div>
      <p className="pt-5 text-sm">
        Interested in VizitDoc? WhatsApp me on{" "}
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm font-semibold whitespace-nowrap text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          {CONTACT_NUMBER}
        </a>
      </p>
    </footer>
  );
}
