import type { Appointment } from "./types";

const FEE_PROBLEM = "Enter the fee in whole rupees, from 0 to 1,000,000.";

export function isValidFee(feeInRupees: number | null): feeInRupees is number {
  return feeInRupees !== null && feeInRupees >= 0 && feeInRupees <= 1_000_000;
}

/** Only a booking without a visit can go without a fee. */
export function findFeeProblem({
  visitTypeId,
  feeInRupees,
}: Pick<Appointment, "visitTypeId" | "feeInRupees">): string | null {
  const canBeEmpty = visitTypeId === null;
  if (feeInRupees === null && canBeEmpty) return null;
  return isValidFee(feeInRupees) ? null : FEE_PROBLEM;
}

/** Such as "Rs 1,250". */
export function formatFee(feeInRupees: number): string {
  return `Rs ${feeInRupees.toLocaleString("en")}`;
}
