/**
 * Helpers for filtering history records by their creation date (createdAt).
 *
 * Dates are compared against the user's local calendar day: a record matches
 * a given day when its createdAt falls between 00:00:00 and 23:59:59.999 of
 * that day in the browser's local timezone.
 */

export type HistoryDateFilterMode = "all" | "single" | "range";

export interface HistoryDateFilter {
  mode: HistoryDateFilterMode;
  /** yyyy-mm-dd (value of an <input type="date">) */
  date?: string;
  /** yyyy-mm-dd */
  startDate?: string;
  /** yyyy-mm-dd */
  endDate?: string;
}

export const EMPTY_HISTORY_DATE_FILTER: HistoryDateFilter = { mode: "all" };

/** Parse a yyyy-mm-dd string as a local Date, or null when invalid. */
export function parseLocalDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  const date = new Date(year, month - 1, day);
  // Reject overflowing dates such as 2026-02-31.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/** Normalize a createdAt value (Date, ISO string, or timestamp) to a Date. */
function toDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value as any);
  return isNaN(date.getTime()) ? null : date;
}

function endOfDay(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Resolve the filter into an inclusive local time range.
 * Returns null when the filter matches everything.
 * Returns undefined when the filter is invalid/unusable (no date selected).
 */
export function resolveDateRange(
  filter: HistoryDateFilter
): { from: Date; to: Date } | null | undefined {
  if (!filter || filter.mode === "all") return null;

  if (filter.mode === "single") {
    const day = parseLocalDate(filter.date);
    if (!day) return undefined;
    return { from: startOfDay(day), to: endOfDay(day) };
  }

  if (filter.mode === "range") {
    const start = parseLocalDate(filter.startDate);
    const end = parseLocalDate(filter.endDate);

    // A range with only one end filled behaves like a single date.
    if (start && !end) {
      return { from: startOfDay(start), to: endOfDay(start) };
    }
    if (!start && end) {
      return { from: startOfDay(end), to: endOfDay(end) };
    }
    if (!start || !end) return undefined;

    // Accept a reversed range by swapping the bounds.
    const from = start <= end ? start : end;
    const to = start <= end ? end : start;
    return { from: startOfDay(from), to: endOfDay(to) };
  }

  return null;
}

/** Whether a createdAt value matches the filter. */
export function matchesDateFilter(
  createdAt: unknown,
  filter: HistoryDateFilter
): boolean {
  const range = resolveDateRange(filter);
  if (range === null) return true;
  if (range === undefined) return true;

  const date = toDate(createdAt);
  if (!date) return false;

  return date.getTime() >= range.from.getTime() && date.getTime() <= range.to.getTime();
}

/** Filter a list of records that have a createdAt field. */
export function filterHistoryByDate<T extends { createdAt?: unknown }>(
  records: readonly T[] | null | undefined,
  filter: HistoryDateFilter
): T[] {
  if (!records) return [];
  return records.filter(record => matchesDateFilter(record.createdAt, filter));
}

/** Whether the filter currently narrows the list (has an effective date). */
export function isDateFilterActive(filter: HistoryDateFilter): boolean {
  return resolveDateRange(filter) !== null && resolveDateRange(filter) !== undefined;
}
