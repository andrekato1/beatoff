import { describe, expect, it } from "vitest";
import { formatDate, formatDateRange, formatMonthYear, fromInputUtc, score, toInputUtc } from "./format";

const d = (s: string) => new Date(s);

describe("formatDate", () => {
  it("shows the day and month in UTC", () => {
    expect(formatDate(d("2026-11-26T23:30:00-05:00"))).toBe("27 November");
  });
  it("adds the UTC time when asked", () => {
    expect(formatDate(d("2026-11-26T09:05:00Z"), true)).toBe("26 November, 09:05 UTC");
  });
  it("says when a date isn't set", () => {
    expect(formatDate(null)).toBe("Not set");
    expect(formatDate(undefined, true)).toBe("Not set");
  });
});

describe("formatMonthYear", () => {
  it("shows the month and year in UTC", () => {
    expect(formatMonthYear(d("2026-11-26T09:05:00Z"))).toBe("November 2026");
  });
  it("is empty when unset", () => {
    expect(formatMonthYear(null)).toBe("");
    expect(formatMonthYear(undefined)).toBe("");
  });
});

describe("formatDateRange", () => {
  const a = d("2026-11-02T00:00:00Z");
  const b = d("2026-12-14T00:00:00Z");
  it("joins both ends", () => {
    expect(formatDateRange(a, b)).toBe("2 November – 14 December");
  });
  it("shows whichever end is set", () => {
    expect(formatDateRange(a, null)).toBe("2 November");
    expect(formatDateRange(null, b)).toBe("14 December");
  });
  it("says when nothing is scheduled", () => {
    expect(formatDateRange(null, null)).toBe("Not scheduled");
  });
});

describe("score", () => {
  it("shows two decimals, or a dash when missing", () => {
    expect(score(4.5)).toBe("4.50");
    expect(score(0)).toBe("0.00");
    expect(score(null)).toBe("–");
    expect(score(undefined)).toBe("–");
  });
});

describe("datetime-local in UTC", () => {
  it("formats a date for the input", () => {
    expect(toInputUtc(d("2026-11-26T09:05:42Z"))).toBe("2026-11-26T09:05");
    expect(toInputUtc(null)).toBe("");
    expect(toInputUtc(undefined)).toBe("");
  });
  it("parses the input as UTC", () => {
    expect(fromInputUtc("2026-11-26T09:05")?.toISOString()).toBe("2026-11-26T09:05:00.000Z");
    expect(fromInputUtc("2026-11-26T10:00")?.toISOString()).toBe("2026-11-26T10:00:00.000Z");
    expect(fromInputUtc("2026-11-26T10:00:00")?.toISOString()).toBe("2026-11-26T10:00:00.000Z");
    expect(fromInputUtc(" 2026-11-26T09:05 ")?.toISOString()).toBe("2026-11-26T09:05:00.000Z");
  });
  it("keeps seconds and milliseconds when the browser sends them", () => {
    expect(fromInputUtc("2026-11-26T10:00:30")?.toISOString()).toBe("2026-11-26T10:00:30.000Z");
    expect(fromInputUtc("2026-11-26T10:00:30.5")?.toISOString()).toBe("2026-11-26T10:00:30.500Z");
  });
  it("rejects free text and impossible dates instead of guessing", () => {
    expect(fromInputUtc("tomorrow")).toBeNull();
    expect(fromInputUtc("2026-11-26")).toBeNull();
    expect(fromInputUtc("2026-11-26 10:00")).toBeNull();
    expect(fromInputUtc("2026-02-30T10:00")).toBeNull();
    expect(fromInputUtc("2026-11-26T24:00")).toBeNull();
    expect(fromInputUtc("2026-11-26T10:00:60")).toBeNull();
  });
  it("round-trips", () => {
    const x = d("2026-12-18T18:30:00Z");
    expect(fromInputUtc(toInputUtc(x))).toEqual(x);
  });
  it("treats empty, blank, invalid or non-text values as unset", () => {
    expect(fromInputUtc(null)).toBeNull();
    expect(fromInputUtc("")).toBeNull();
    expect(fromInputUtc("   ")).toBeNull();
    expect(fromInputUtc("2026-13-45T10:30")).toBeNull();
    expect(fromInputUtc(new File([], "x.txt"))).toBeNull();
  });
});
