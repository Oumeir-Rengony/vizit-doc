import type { Metadata } from "next";

import { SetupScreen } from "@/components/setup/setup-screen";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

export const metadata: Metadata = { title: "Setup" };

export default async function SetupPage() {
  // The layout does not run again when a link opens another page.
  await requireDoctor();

  return <SetupScreen />;
}
