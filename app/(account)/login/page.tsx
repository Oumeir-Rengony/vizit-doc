import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/account/login-form";
import { getSignedInAccountId } from "@/lib/auth/signed-in-doctor";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const accountId = await getSignedInAccountId();
  if (accountId !== null) redirect("/");

  return (
    <>
      <h1 className="type-title">Sign in to your diary</h1>
      <LoginForm />
    </>
  );
}
