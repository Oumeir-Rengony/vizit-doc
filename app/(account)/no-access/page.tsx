import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/account/sign-out-button";
import { WhatsAppButton } from "@/components/app/whatsapp-button";
import {
  getSignedInAccountId,
  getSignedInDoctor,
} from "@/lib/auth/signed-in-doctor";

export const metadata: Metadata = { title: "No diary for this account" };

export default async function NoAccessPage() {
  const accountId = await getSignedInAccountId();
  if (accountId === null) redirect("/login");

  const doctor = await getSignedInDoctor();
  if (doctor !== null) redirect("/");

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="type-title">This account has no diary</h1>
        <p>
          You are signed in, but your account isn&apos;t linked to a doctor yet.
          Message me to link it, or sign in with another account.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <WhatsAppButton />
        <SignOutButton />
      </div>
    </>
  );
}
