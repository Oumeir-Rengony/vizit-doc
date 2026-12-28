"use client";

import {
  CalendarDaysIcon,
  HouseIcon,
  type LucideIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { WHATSAPP_HREF } from "@/lib/contact";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./whatsapp-icon";

type Screen = { href: string; label: string; Icon: LucideIcon };

const SCREENS: Screen[] = [
  { href: "/", label: "Home", Icon: HouseIcon },
  { href: "/calendar", label: "Calendar", Icon: CalendarDaysIcon },
  { href: "/patients", label: "Patients", Icon: UsersIcon },
  { href: "/setup", label: "Setup", Icon: SettingsIcon },
];

/** A list down the side on a large screen, and a bar along the bottom on a small one. */
export function MainNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:static lg:border-0 lg:pb-0"
    >
      <ul className="grid grid-cols-5 gap-1 p-1 lg:grid-cols-1 lg:p-0">
        {SCREENS.map(({ href, label, Icon }) => {
          // A page inside a screen, such as one patient, belongs to that screen.
          const isCurrent =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-xs outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-base",
                  isCurrent && "bg-accent font-semibold hover:bg-accent",
                )}
              >
                <Icon aria-hidden className="size-5" />
                {label}
              </Link>
            </li>
          );
        })}
        {/* The sidebar of a large screen has the contact card instead. */}
        <li className="lg:hidden">
          <a
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-xs font-semibold whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground">
              <WhatsAppIcon className="size-3.5" />
            </span>
            Contact
          </a>
        </li>
      </ul>
    </nav>
  );
}
