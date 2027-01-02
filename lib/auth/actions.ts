"use server";

import { redirect } from "next/navigation";

import { getText } from "@/lib/diary/form";

import { neonAuth } from "./neon-auth";

export type SignInState = {
  problem: string | null;
  // Sent back because React empties the form after each try.
  email: string;
};

export async function signIn(
  previousState: SignInState,
  form: FormData,
): Promise<SignInState> {
  const email = getText(form, "email", 254);
  // Not trimmed, because a password can start or end with a space.
  const password = String(form.get("password") ?? "");

  const { error } = await neonAuth.signIn.email({ email, password });
  if (error) {
    return { problem: getSignInProblem(error.status), email };
  }

  redirect("/");
}

function getSignInProblem(status: number): string {
  if (status === 429) {
    return "Too many tries. Wait a minute, then try again.";
  }
  if (status >= 500) {
    return "Sign-in isn't working right now. Try again in a few minutes.";
  }
  // Does not say which one is wrong, so nobody can find out who has an account.
  return "The email or password is wrong. Check both and try again.";
}

export async function signOut() {
  const { error } = await neonAuth.signOut();
  if (error) {
    throw new Error(`Unable to sign out: ${error.code}`);
  }

  redirect("/login");
}
