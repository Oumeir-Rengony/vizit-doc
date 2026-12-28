import { CONTACT_NUMBER, WHATSAPP_HREF } from "@/lib/contact";

import { AnimatedLogoMark } from "./animated-logo-mark";
import { WhatsAppButton } from "./whatsapp-button";

/** The last thing on every page. The padding at the bottom clears the phone menu. */
export function ContactFooter() {
  return (
    <footer className="overflow-hidden bg-foreground pb-20 text-background lg:pb-0">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-12 md:py-14">
        <AnimatedLogoMark className="size-36 md:order-last md:size-60" />
        <div className="flex max-w-xl flex-col items-start gap-4">
          <p className="type-title text-balance">
            Want this for your real patients?
          </p>
          <p className="text-pretty">
            Made for doctors in Mauritius. Bookings and patient history in one
            place. Message me and I&apos;ll help you start.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-4">
            <WhatsAppButton className="h-12 px-5 text-base has-data-[icon=inline-start]:pl-4" />
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="type-heading rounded-sm whitespace-nowrap underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-background"
            >
              {CONTACT_NUMBER}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
