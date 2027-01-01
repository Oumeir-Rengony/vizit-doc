import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  addConsultation,
  addPatient,
  deleteConsultation,
  describeAllergies,
  saveConsultation,
  saveContactDetails,
  saveFee,
  saveNote,
  searchPatients,
} from "@/lib/diary/patients";
import { getDiary } from "@/lib/diary/store";

import {
  ANNA,
  at,
  BEN,
  CHLOE,
  createAppointment,
  createConsultation,
  setNow,
  startDiary,
  TODAY,
} from "../support/test-diary";

const NOTHING_WRITTEN = { issue: "", diagnosis: "", medication: "" };
const NOTES = { issue: "Fever", diagnosis: "Flu", medication: "Rest" };
const DINA = { name: "Dina Evans", phone: "", dateOfBirth: "" };

beforeEach(() => {
  setNow(TODAY, "10:35");
  startDiary();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("searchPatients", () => {
  function search(text: string): string[] {
    const matches = searchPatients([CHLOE, BEN, ANNA], text);
    return matches.map((patient) => patient.name);
  }

  it("gives everyone in order of name without a search", () => {
    expect(search("  ")).toEqual(["Anna Bell", "Ben Carter", "Chloé Durand"]);
  });

  it("ignores case and accents", () => {
    expect(search("CHLOE")).toEqual(["Chloé Durand"]);
    expect(search("chloé")).toEqual(["Chloé Durand"]);
  });

  it("finds part of a number, with or without spaces", () => {
    expect(search("5712 34")).toEqual(["Anna Bell"]);
  });

  it("finds nobody", () => {
    expect(search("zz")).toEqual([]);
  });
});

describe("describeAllergies", () => {
  it("tells apart not asked and none known", () => {
    expect(describeAllergies(null)).toBe("Not asked yet");
    expect(describeAllergies("")).toBe("No known allergies");
    expect(describeAllergies("Peanuts")).toBe("Peanuts");
  });
});

describe("addPatient", () => {
  it("adds a patient without a consultation", () => {
    const result = addPatient({ ...DINA, phone: "5999 1234" }, NOTHING_WRITTEN);

    expect(result.problem).toBeNull();
    expect(getDiary().patients.at(-1)).toMatchObject({
      id: result.patientId,
      name: "Dina Evans",
      phone: "+23059991234",
      allergies: null,
    });
    expect(getDiary().consultations).toEqual([]);
  });

  it("adds the first consultation too", () => {
    const { patientId } = addPatient(DINA, NOTES);

    expect(getDiary().consultations).toEqual([
      {
        ...NOTES,
        id: expect.any(Number),
        patientId,
        appointmentId: null,
        createdAt: at(TODAY, "10:35"),
      },
    ]);
    expect(getDiary().consultations[0].id).toBeLessThan(getDiary().nextId);
  });

  it.each([
    ["no name", { name: "" }, "Enter the patient's name"],
    ["a bad number", { phone: "12" }, "Enter a valid mobile number"],
    ["a birth in the future", { dateOfBirth: "2026-03-12" }, "in the future"],
    [
      "someone who already exists",
      { name: "ANNA BELL", phone: "5712 3456" },
      "already exists",
    ],
  ])("refuses %s", (_case, changes, problem) => {
    const result = addPatient({ ...DINA, ...changes }, NOTHING_WRITTEN);

    expect(result.problem).toContain(problem);
    expect(getDiary().patients).toHaveLength(3);
  });

  it("allows a birth today", () => {
    const newborn = { ...DINA, dateOfBirth: TODAY };
    expect(addPatient(newborn, NOTHING_WRITTEN).problem).toBeNull();
  });
});

describe("saveContactDetails", () => {
  it("saves the same patient again without calling it a duplicate", () => {
    const details = { ...DINA, name: ANNA.name, phone: "5712 3456" };
    expect(saveContactDetails(ANNA.id, details, "fr").problem).toBeNull();
    expect(getDiary().patients[0]).toMatchObject({
      phone: "+23057123456",
      language: "fr",
      allergies: "Penicillin",
    });
  });

  it("refuses the name and number of someone else", () => {
    const details = { ...DINA, name: ANNA.name, phone: ANNA.phone };
    const result = saveContactDetails(BEN.id, details, "en");
    expect(result.problem).toContain("already exists");
    expect(getDiary().patients[1]).toEqual(BEN);
  });
});

describe("consultations of a booking", () => {
  const target = {
    patientId: ANNA.id,
    appointmentId: 101,
    seenAt: at(TODAY, "10:30"),
  };

  it("saves the notes and the fee together while the patient is there", () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });

    expect(addConsultation(target, NOTES, 900).problem).toBeNull();
    expect(getDiary().consultations).toMatchObject([
      { ...NOTES, appointmentId: 101 },
    ]);
    expect(getDiary().appointments[0].feeInRupees).toBe(900);
  });

  it("refuses empty notes and a missing fee", () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });

    const withoutNotes = addConsultation(target, NOTHING_WRITTEN, 900);
    expect(withoutNotes.problem).toContain("Fill in the issue");
    const withoutFee = addConsultation(target, NOTES, null);
    expect(withoutFee.problem).toContain("Enter the fee");
    expect(getDiary().consultations).toEqual([]);
  });

  it.each(["booked", "completed", "no_show"] as const)(
    "changes nothing while the booking is %s",
    (status) => {
      const appointments = [createAppointment({ status })];
      const consultations = [createConsultation()];
      startDiary({ appointments, consultations });

      const added = addConsultation(target, NOTES, 900);
      const saved = saveConsultation(consultations[0], NOTES, 900);
      saveNote(101, "issue", "Other");
      const fee = saveFee(101, 900);
      const wasDeleted = deleteConsultation(201);

      expect(added.problem).toContain("only be changed");
      expect(saved.problem).toContain("only be changed");
      expect(fee.problem).toContain("only be changed");
      expect(wasDeleted).toBe(false);
      expect(getDiary()).toMatchObject({ appointments, consultations });
    },
  );

  it("locks a visit that was left as arrived once the day is over", () => {
    startDiary({
      appointments: [createAppointment({ status: "arrived" })],
      consultations: [createConsultation()],
    });
    setNow("2026-03-12", "08:00");

    expect(saveFee(101, 900).problem).toContain("only be changed");
    expect(deleteConsultation(201)).toBe(false);
  });
});

describe("consultations without a booking", () => {
  const written = createConsultation({ appointmentId: null });

  beforeEach(() => {
    startDiary({ consultations: [written] });
  });

  it("can change and go on the day they were written", () => {
    expect(saveConsultation(written, NOTES, null).problem).toBeNull();
    expect(getDiary().consultations[0]).toMatchObject(NOTES);
    expect(deleteConsultation(written.id)).toBe(true);
    expect(getDiary().consultations).toEqual([]);
  });

  it("are locked the day after", () => {
    setNow("2026-03-12", "00:00");

    const result = saveConsultation(written, NOTES, null);
    expect(result.problem).toContain("on the day it was written");
    expect(deleteConsultation(written.id)).toBe(false);
    expect(getDiary().consultations).toEqual([written]);
  });
});

describe("saveNote", () => {
  beforeEach(() => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });
  });

  it("starts a consultation once, and goes on with the same one", () => {
    saveNote(101, "issue", "Fever ");
    saveNote(101, "diagnosis", "Flu");

    expect(getDiary().consultations).toEqual([
      {
        id: expect.any(Number),
        patientId: ANNA.id,
        appointmentId: 101,
        createdAt: at(TODAY, "10:30"),
        issue: "Fever",
        diagnosis: "Flu",
        medication: "",
      },
    ]);
  });

  it("removes the consultation when all of it is cleared", () => {
    saveNote(101, "issue", "Fever");
    saveNote(101, "issue", " ");
    expect(getDiary().consultations).toEqual([]);
  });
});

describe("saveFee", () => {
  it("changes this booking and not the usual fee", () => {
    startDiary({ appointments: [createAppointment({ status: "arrived" })] });

    expect(saveFee(101, 0).problem).toBeNull();
    expect(getDiary().appointments[0].feeInRupees).toBe(0);
    expect(getDiary().visitTypes[0].feeInRupees).toBe(700);
    expect(saveFee(101, -5).problem).toContain("Enter the fee");
    expect(getDiary().appointments[0].feeInRupees).toBe(0);
  });
});
