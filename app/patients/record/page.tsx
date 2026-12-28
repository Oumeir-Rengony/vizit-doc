import type { Metadata } from "next";

import { RecordScreen } from "@/components/patients/record-screen";

export const metadata: Metadata = { title: "Patient record" };

export default function PatientRecordPage() {
  return <RecordScreen />;
}
