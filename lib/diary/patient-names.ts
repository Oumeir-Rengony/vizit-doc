import type { Patient } from "./types";

/** Lower case and without accents, so that "noel" finds "Jean-Noël". */
export function simplifyName(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Only the words, so that "sarah b" is the same name as "Sarah  B.". */
function getNameWords(name: string): string {
  return simplifyName(name)
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

/** The patients who may be the person with this name. */
export function findSameName(patients: Patient[], name: string): Patient[] {
  const words = getNameWords(name);
  if (words === "") return [];

  return patients.filter((patient) => getNameWords(patient.name) === words);
}
