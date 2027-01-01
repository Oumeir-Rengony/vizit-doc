import { describe, expect, it } from "vitest";

import { findFeeProblem, formatFee, isValidFee } from "@/lib/diary/fee";
import { getInteger, getText, toInteger } from "@/lib/diary/form";
import { cleanPhone } from "@/lib/diary/phone";

function createForm(name: string, value: string): FormData {
  const form = new FormData();
  form.set(name, value);
  return form;
}

describe("cleanPhone", () => {
  it.each([
    ["5712 3456", "+23057123456"],
    ["230 5712 3456", "+23057123456"],
    ["+230 5712-3456", "+23057123456"],
    ["00230 5712 3456", "+23057123456"],
    ["+33 (6) 12.34.56.78", "+33612345678"],
  ])("writes %s as %s", (text, phone) => {
    expect(cleanPhone(text)).toBe(phone);
  });

  it.each(["", "5712 345", "4712 3456", "+0123456789", "call me"])(
    "refuses %s",
    (text) => {
      expect(cleanPhone(text)).toBeNull();
    },
  );
});

describe("fees", () => {
  it("can be from 0 to 1,000,000", () => {
    expect(isValidFee(0)).toBe(true);
    expect(isValidFee(1_000_000)).toBe(true);
    expect(isValidFee(-1)).toBe(false);
    expect(isValidFee(1_000_001)).toBe(false);
    expect(isValidFee(null)).toBe(false);
  });

  it("can only be empty without a visit", () => {
    expect(findFeeProblem({ visitTypeId: null, feeInRupees: null })).toBeNull();
    expect(findFeeProblem({ visitTypeId: 1, feeInRupees: null })).not.toBeNull();
    expect(findFeeProblem({ visitTypeId: null, feeInRupees: -1 })).not.toBeNull();
  });

  it("are shown with the currency", () => {
    expect(formatFee(1250)).toBe("Rs 1,250");
  });
});

describe("form values", () => {
  it("trims text and cuts it at the limit", () => {
    expect(getText(createForm("name", "  Anna  "), "name")).toBe("Anna");
    expect(getText(createForm("name", "abcdef"), "name", 3)).toBe("abc");
    expect(getText(new FormData(), "name")).toBe("");
  });

  it("counts a line break as one character", () => {
    expect(getText(createForm("note", "a\r\nb"), "note", 3)).toBe("a\nb");
  });

  it("reads whole numbers only", () => {
    expect(getInteger(createForm("fee", " 700 "), "fee")).toBe(700);
    expect(toInteger("0")).toBe(0);
    expect(toInteger("")).toBeNull();
    expect(toInteger("7.5")).toBeNull();
    expect(toInteger("abc")).toBeNull();
  });
});
