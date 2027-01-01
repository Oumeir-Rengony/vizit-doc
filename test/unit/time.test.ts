import { describe, expect, it } from "vitest";

import {
  addDays,
  addMinutes,
  formatAge,
  formatDate,
  formatLongDay,
  getAgeInYears,
  getDay,
  getDaysBetween,
  getMonday,
  getTimeOfDay,
  getWeekday,
  isDay,
  isStartOfTime,
  isTimeOfDay,
  parseTypedTime,
  toTime,
} from "@/lib/diary/time";

describe("Mauritius time", () => {
  it("is four hours ahead of UTC", () => {
    const morning = Date.parse("2026-03-11T06:00:00Z");

    expect(getDay(morning)).toBe("2026-03-11");
    expect(getTimeOfDay(morning)).toBe("10:00");
    expect(toTime("2026-03-11", "10:00")).toBe(morning);
  });

  it("starts the next day at 20:00 UTC", () => {
    expect(getDay(Date.parse("2026-03-11T19:59:59Z"))).toBe("2026-03-11");
    expect(getDay(Date.parse("2026-03-11T20:00:00Z"))).toBe("2026-03-12");
  });
});

describe("days", () => {
  it("adds days across months, years and leap days", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });

  it("numbers Sunday as 0", () => {
    expect(getWeekday("2026-03-15")).toBe(0);
    expect(getWeekday("2026-03-11")).toBe(3);
  });

  it("starts the week on Monday, also for a Sunday", () => {
    expect(getMonday("2026-03-09")).toBe("2026-03-09");
    expect(getMonday("2026-03-11")).toBe("2026-03-09");
    expect(getMonday("2026-03-15")).toBe("2026-03-09");
  });

  it("counts the days between two days", () => {
    expect(getDaysBetween("2026-02-27", "2026-03-02")).toBe(3);
    expect(getDaysBetween("2026-03-02", "2026-02-27")).toBe(-3);
  });

  it("formats days", () => {
    expect(formatLongDay("2026-12-28")).toBe("Monday 28 December");
    expect(formatDate("2026-12-28")).toBe("28 Dec 2026");
  });
});

describe("isDay", () => {
  it("accepts a day", () => {
    expect(isDay("2026-03-11")).toBe(true);
  });

  it.each([null, "", "2026-3-1", "11/03/2026", "2026-13-01", "2026-03-32"])(
    "refuses %s",
    (text) => {
      expect(isDay(text)).toBe(false);
    },
  );
});

describe("isTimeOfDay", () => {
  it.each(["00:00", "09:30", "23:59"])("accepts %s", (text) => {
    expect(isTimeOfDay(text)).toBe(true);
  });

  it.each(["", "9:30", "24:00", "12:60", "12:30:00"])("refuses %s", (text) => {
    expect(isTimeOfDay(text)).toBe(false);
  });
});

describe("parseTypedTime", () => {
  it.each([
    ["930", "09:30"],
    ["0930", "09:30"],
    ["9:30", "09:30"],
    ["9.30", "09:30"],
    ["9h30", "09:30"],
    [" 17:05 ", "17:05"],
    ["9", "09:00"],
    ["17", "17:00"],
    ["245", "02:45"],
  ])("reads %s as %s", (text, timeOfDay) => {
    expect(parseTypedTime(text)).toBe(timeOfDay);
  });

  it.each(["", "1", "93", "9:3", "130", "2400", "1260", "noon"])(
    "does not guess what %s means",
    (text) => {
      expect(parseTypedTime(text)).toBeNull();
    },
  );
});

describe("isStartOfTime", () => {
  it("matches a time while it is being typed", () => {
    expect(isStartOfTime("17", "17:30")).toBe(true);
    expect(isStartOfTime("9", "09:15")).toBe(true);
    expect(isStartOfTime("1", "17:30")).toBe(true);
    expect(isStartOfTime("9", "19:00")).toBe(false);
  });
});

describe("addMinutes", () => {
  it("adds minutes, and continues after midnight", () => {
    expect(addMinutes("08:30", 20)).toBe("08:50");
    expect(addMinutes("08:50", 20)).toBe("09:10");
    expect(addMinutes("23:50", 20)).toBe("00:10");
  });
});

describe("age", () => {
  it("goes up on the birthday itself", () => {
    expect(getAgeInYears("1984-05-14", "2026-05-13")).toBe(41);
    expect(getAgeInYears("1984-05-14", "2026-05-14")).toBe(42);
  });

  it("is written in words", () => {
    expect(formatAge("2026-01-01", "2026-03-11")).toBe("Under 1 year old");
    expect(formatAge("2025-01-01", "2026-03-11")).toBe("1 year old");
    expect(formatAge("1984-05-14", "2026-03-11")).toBe("41 years old");
  });
});
