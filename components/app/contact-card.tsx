import { WhatsAppButton } from "./whatsapp-button";

/** The invitation in the sidebar. On a small screen, the main menu has a link instead. */
export function ContactCard() {
  return (
    <aside
      aria-label="Get VizitDocter"
      className="hidden flex-col gap-3 rounded-xl bg-accent p-4 lg:flex"
    >
      <p className="type-subheading text-balance">
        Made for doctors in Mauritius
      </p>
      <p className="text-sm">
        Bookings and patient history in one place. Message me and I&apos;ll help
        you start.
      </p>
      <WhatsAppButton className="w-full px-2" />
    </aside>
  );
}
