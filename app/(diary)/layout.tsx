import Link from "next/link";

import { SignOutButton } from "@/components/account/sign-out-button";
import { ContactCard } from "@/components/app/contact-card";
import { ContactFooter } from "@/components/app/contact-footer";
import { DemoBar } from "@/components/app/demo-bar";
import { DiaryGate } from "@/components/app/diary-gate";
import { DoctorSignature } from "@/components/app/doctor-signature";
import { Logo } from "@/components/app/logo";
import { MainNav } from "@/components/app/main-nav";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

export default async function DiaryLayout({ children }: LayoutProps<"/">) {
  await requireDoctor();

  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="border-b bg-card lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-6 px-4 py-2 lg:sticky lg:top-0 lg:max-h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:px-3 lg:py-6">
            <Link
              href="/"
              className="rounded-md px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring lg:self-start lg:px-3"
            >
              <Logo />
            </Link>
            <MainNav />
            <DoctorSignature />
            <SignOutButton />
            <ContactCard />
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <DemoBar />
          <main
            id="content"
            className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-8 lg:pt-8"
          >
            <DiaryGate>{children}</DiaryGate>
          </main>
          <ContactFooter />
        </div>
      </div>
    </>
  );
}
