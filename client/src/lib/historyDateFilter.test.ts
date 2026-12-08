import { describe, expect, it } from "vitest";
import {
  EMPTY_HISTORY_DATE_FILTER,
  filterHistoryByDate,
  isDateFilterActive,
  matchesDateFilter,
  parseLocalDate,
  resolveDateRange,
  type HistoryDateFilter,
} from "./historyDateFilter";

// Build a local-time ISO-ish Date so the tests do not depend on the TZ.
const local = (
  year: number,
  month: number,
  day: number,
  hour = 12,
  minute = 0
) => new Date(year, month - 1, day, hour, minute);

const records = [
  { id: 1, createdAt: local(2026, 1, 10, 8, 30) },
  { id: 2, createdAt: local(2026, 1, 20, 0, 0) },
  { id: 3, createdAt: local(2026, 1, 20, 23, 59) },
  { id: 4, createdAt: local(2026, 2, 5, 14, 15) },
  { id: 5, createdAt: "2026-03-01T10:00:00" },
];

const ids = (list: { id: number }[]) => list.map(r => r.id);

describe("parseLocalDate", () => {
  it("parses a yyyy-mm-dd string as a local date", () => {
    const date = parseLocalDate("2026-01-20");
    expect(date).not.toBeNull();
    expect(date!.getFullYear()).toBe(2026);
    expect(date!.getMonth()).toBe(0);
    expect(date!.getDate()).toBe(20);
    expect(date!.getHours()).toBe(0);
  });

  it("rejects empty, malformed and overflowing dates", () => {
    expect(parseLocalDate("")).toBeNull();
    expect(parseLocalDate("20/01/2026")).toBeNull();
    expect(parseLocalDate("2026-13-01")).toBeNull();
    expect(parseLocalDate("2026-02-31")).toBeNull();
  });
});

describe("resolveDateRange", () => {
  it("returns null for the 'all' mode", () => {
    expect(resolveDateRange(EMPTY_HISTORY_DATE_FILTER)).toBeNull();
  });

  it("covers the whole selected day for 'single' mode", () => {
    const range = resolveDateRange({ mode: "single", date: "2026-01-20" });
    expect(range).not.toBeNull();
    expect(range!.from).toEqual(local(2026, 1, 20, 0, 0));
    expect(range!.to.getHours()).toBe(23);
    expect(range!.to.getMinutes()).toBe(59);
    expect(range!.to.getSeconds()).toBe(59);
  });

  it("returns undefined when no date is selected", () => {
    expect(resolveDateRange({ mode: "single", date: "" })).toBeUndefined();
    expect(resolveDateRange({ mode: "range" })).toBeUndefined();
  });

  it("handles an open-ended range as a single day", () => {
    const startOnly = resolveDateRange({
      mode: "range",
      startDate: "2026-02-05",
    });
    expect(startOnly!.from).toEqual(local(2026, 2, 5, 0, 0));
    expect(startOnly!.to.getHours()).toBe(23);

    const endOnly = resolveDateRange({
      mode: "range",
      endDate: "2026-02-05",
    });
    expect(endOnly!.from).toEqual(local(2026, 2, 5, 0, 0));
  });

  it("swaps reversed bounds so the range stays inclusive", () => {
    const range = resolveDateRange({
      mode: "range",
      startDate: "2026-02-05",
      endDate: "2026-01-10",
    });
    expect(range!.from).toEqual(local(2026, 1, 10, 0, 0));
    expect(range!.to.getTime()).toBe(
      new Date(2026, 1, 5, 23, 59, 59, 999).getTime()
    );
  });
});

describe("matchesDateFilter", () => {
  it("matches everything with no filter", () => {
    for (const record of records) {
      expect(matchesDateFilter(record.createdAt, EMPTY_HISTORY_DATE_FILTER)).toBe(
        true
      );
    }
  });

  it("matches records on the selected day, including both day edges", () => {
    const filter: HistoryDateFilter = { mode: "single", date: "2026-01-20" };
    expect(ids(records.filter(r => matchesDateFilter(r.createdAt, filter)))).toEqual(
      [2, 3]
    );
  });

  it("matches an inclusive range across days", () => {
    const filter: HistoryDateFilter = {
      mode: "range",
      startDate: "2026-01-20",
      endDate: "2026-02-05",
    };
    expect(ids(records.filter(r => matchesDateFilter(r.createdAt, filter)))).toEqual(
      [2, 3, 4]
    );
  });

  it("accepts ISO strings, Date objects and timestamps", () => {
    expect(matchesDateFilter(local(2026, 1, 20), { mode: "single", date: "2026-01-20" })).toBe(true);
    expect(
      matchesDateFilter(local(2026, 1, 20).getTime(), {
        mode: "single",
        date: "2026-01-20",
      })
    ).toBe(true);
  });

  it("excludes records with a missing or invalid createdAt", () => {
    const filter: HistoryDateFilter = { mode: "single", date: "2026-01-20" };
    expect(matchesDateFilter(null, filter)).toBe(false);
    expect(matchesDateFilter(undefined, filter)).toBe(false);
    expect(matchesDateFilter("not-a-date", filter)).toBe(false);
  });
});

describe("filterHistoryByDate / isDateFilterActive", () => {
  it("returns an empty list for missing data", () => {
    expect(filterHistoryByDate(undefined, EMPTY_HISTORY_DATE_FILTER)).toEqual([]);
    expect(filterHistoryByDate(null, EMPTY_HISTORY_DATE_FILTER)).toEqual([]);
  });

  it("keeps the whole list when there is no filter", () => {
    expect(ids(filterHistoryByDate(records, EMPTY_HISTORY_DATE_FILTER))).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  it("narrows the list by day or range", () => {
    expect(
      ids(filterHistoryByDate(records, { mode: "single", date: "2026-02-05" }))
    ).toEqual([4]);
    expect(
      ids(
        filterHistoryByDate(records, {
          mode: "range",
          startDate: "2026-02-01",
          endDate: "2026-03-31",
        })
      )
    ).toEqual([4, 5]);
  });

  it("reports whether the filter narrows the list", () => {
    expect(isDateFilterActive(EMPTY_HISTORY_DATE_FILTER)).toBe(false);
    expect(isDateFilterActive({ mode: "single", date: "" })).toBe(false);
    expect(isDateFilterActive({ mode: "single", date: "2026-01-20" })).toBe(true);
    expect(
      isDateFilterActive({
        mode: "range",
        startDate: "2026-01-01",
        endDate: "2026-01-31",
      })
    ).toBe(true);
  });
});
