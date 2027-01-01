import { describe, expect, it } from "vitest";

import { findSameName } from "@/lib/diary/patient-names";

import { ANNA, BEN, CHLOE } from "../support/test-diary";

const PATIENTS = [ANNA, BEN, CHLOE];

describe("findSameName", () => {
  it.each(["Chloé Durand", "chloe durand", " Chloe  Durand. ", "Chloe-Durand"])(
    "recognises %s",
    (name) => {
      expect(findSameName(PATIENTS, name)).toEqual([CHLOE]);
    },
  );

  it.each(["", " . ", "Chloé", "Chloé Durand-Roy"])(
    "does not recognise '%s'",
    (name) => {
      expect(findSameName(PATIENTS, name)).toEqual([]);
    },
  );
});
