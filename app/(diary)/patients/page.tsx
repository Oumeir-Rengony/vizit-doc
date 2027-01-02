import type { Metadata } from "next";

import { PatientsScreen } from "@/components/patients/patients-screen";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage() {
  // The layout does not run again when a link opens another page.
  await requireDoctor();

  return <PatientsScreen />;
}
