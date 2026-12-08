import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EMPTY_HISTORY_DATE_FILTER,
  isDateFilterActive,
  type HistoryDateFilter,
  type HistoryDateFilterMode,
} from "@/lib/historyDateFilter";
import { CalendarRange, Filter, X } from "lucide-react";

interface HistoryDateFilterProps {
  /** Filter applied to the currently rendered list. */
  value: HistoryDateFilter;
  /**
   * Called with the draft filter every time an input changes, so the list
   * updates as soon as a valid date is picked.
   */
  onChange: (filter: HistoryDateFilter) => void;
  /** Number of records after filtering. */
  resultCount: number;
  /** Number of records before filtering (shown while a filter is active). */
  totalCount: number;
}

const MODES: { value: HistoryDateFilterMode; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "single", label: "Một ngày" },
  { value: "range", label: "Khoảng ngày" },
];

export default function HistoryDateFilter({
  value,
  onChange,
  resultCount,
  totalCount,
}: HistoryDateFilterProps) {
  const active = isDateFilterActive(value);

  const setMode = (mode: HistoryDateFilterMode) => {
    if (mode === "all") {
      onChange({ ...EMPTY_HISTORY_DATE_FILTER });
      return;
    }
    if (mode === "single") {
      onChange({ mode, date: value.date ?? value.startDate ?? "" });
      return;
    }
    // When switching from a single day, carry it over as the start of the range.
    const single = value.mode === "single" ? value.date : undefined;
    onChange({
      mode: "range",
      startDate: value.startDate ?? single ?? "",
      endDate: value.endDate ?? single ?? "",
    });
  };

  return (
    <div
      data-testid="history-date-filter"
      className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 animate-fade-in-up"
    >
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="form-label flex items-center gap-2 mb-2 text-sm font-medium text-gray-700">
            <Filter className="w-4 h-4" />
            Lọc theo ngày tạo
          </p>
          <div className="inline-flex rounded-lg bg-gray-100 p-1">
            {MODES.map(mode => (
              <Button
                key={mode.value}
                type="button"
                variant={value.mode === mode.value ? "default" : "ghost"}
                size="sm"
                aria-pressed={value.mode === mode.value}
                onClick={() => setMode(mode.value)}
              >
                {mode.label}
              </Button>
            ))}
          </div>
        </div>

        {value.mode === "single" && (
          <div>
            <Label htmlFor="history-filter-date" className="mb-1">
              Ngày
            </Label>
            <Input
              id="history-filter-date"
              type="date"
              value={value.date ?? ""}
              onChange={e => onChange({ ...value, date: e.target.value })}
              className="w-[180px]"
            />
          </div>
        )}

        {value.mode === "range" && (
          <>
            <div>
              <Label htmlFor="history-filter-start" className="mb-1">
                Từ ngày
              </Label>
              <Input
                id="history-filter-start"
                type="date"
                value={value.startDate ?? ""}
                max={value.endDate || undefined}
                onChange={e =>
                  onChange({ ...value, startDate: e.target.value })
                }
                className="w-[180px]"
              />
            </div>
            <div>
              <Label htmlFor="history-filter-end" className="mb-1">
                Đến ngày
              </Label>
              <Input
                id="history-filter-end"
                type="date"
                value={value.endDate ?? ""}
                min={value.startDate || undefined}
                onChange={e => onChange({ ...value, endDate: e.target.value })}
                className="w-[180px]"
              />
            </div>
          </>
        )}

        {active && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange({ ...EMPTY_HISTORY_DATE_FILTER })}
          >
            <X className="w-4 h-4" />
            Xóa bộ lọc
          </Button>
        )}
      </div>

      {active && (
        <p className="mt-3 text-sm text-gray-500 flex items-center gap-1">
          <CalendarRange className="w-4 h-4" />
          Hiển thị {resultCount} / {totalCount} kết quả
        </p>
      )}
    </div>
  );
}
