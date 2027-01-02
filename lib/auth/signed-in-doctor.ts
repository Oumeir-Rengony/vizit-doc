import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { database } from "@/lib/database";

import { neonAuth } from "./neon-auth";

// The provider of these accounts in the doctor_logins table.
const PROVIDER = "neon";

export type SignedInDoctor = {
  // Text, because a bigint can be too large for a JavaScript number.
  id: string;
  name: string;
};

// The functions below use cache because the layout and the page of one request
// both ask who is signed in.

/** The ID that the sign-in service gave the account. Null when signed out. */
export const getSignedInAccountId = cache(async (): Promise<string | null> => {
  const { data, error } = await neonAuth.getSession();

  // Without this, a fault at Neon would look like being signed out.
  if (error && error.status >= 500) {
    throw new Error(`Unable to check who is signed in: ${error.code}`);
  }
  return data?.user?.id ?? null;
});

/** Null when signed out, and when the account is not linked to a doctor. */
export const getSignedInDoctor = cache(
  async (): Promise<SignedInDoctor | null> => {
    const accountId = await getSignedInAccountId();
    if (accountId === null) return null;

    const result = await database.query<SignedInDoctor>(
      `SELECT doctors.id, doctors.name
       FROM doctor_logins
       JOIN doctors ON doctors.id = doctor_logins.doctor_id
       WHERE doctor_logins.provider = $1
         AND doctor_logins.provider_user_id = $2`,
      [PROVIDER, accountId],
    );
    return result.rows[0] ?? null;
  },
);

/**
 * For every page of the diary, and later for everything that reads or saves
 * data. The check in proxy.ts is only there to redirect early.
 */
export async function requireDoctor(): Promise<SignedInDoctor> {
  const accountId = await getSignedInAccountId();
  if (accountId === null) redirect("/login");

  const doctor = await getSignedInDoctor();
  if (doctor === null) redirect("/no-access");

  return doctor;
}
