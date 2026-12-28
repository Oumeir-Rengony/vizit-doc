import { WhatsAppButton } from "./whatsapp-button";

/** The invitation in the sidebar. On a small screen, the main menu has a link instead. */
export function ContactCard() {
  return (
    <aside
      aria-label="Get VizitDoc"
      className="hidden flex-col gap-3 rounded-xl bg-accent p-4 lg:flex"
    >
      <p className="type-subheading text-balance">
        Run your own practice on VizitDoc
      </p>
      <p className="text-sm">
        Your patients, your hours, your fees. Message me and I&apos;ll help you
        get started.
      </p>
      <WhatsAppButton className="w-full px-2" />
    </aside>
  );
}
