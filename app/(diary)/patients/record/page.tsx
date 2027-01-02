import type { Metadata } from "next";

import { RecordScreen } from "@/components/patients/record-screen";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

export const metadata: Metadata = { title: "Patient record" };

export default async function PatientRecordPage() {
  // The layout does not run again when a link opens another page.
  await requireDoctor();

  return <RecordScreen />;
}
