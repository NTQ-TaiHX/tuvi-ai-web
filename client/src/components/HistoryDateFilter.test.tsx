import React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HistoryDateFilter from "./HistoryDateFilter";
import { EMPTY_HISTORY_DATE_FILTER } from "@/lib/historyDateFilter";

const render = (props: Partial<Parameters<typeof HistoryDateFilter>[0]>) =>
  renderToStaticMarkup(
    <HistoryDateFilter
      value={EMPTY_HISTORY_DATE_FILTER}
      onChange={() => {}}
      resultCount={0}
      totalCount={0}
      {...props}
    />
  );

describe("HistoryDateFilter", () => {
  it("shows the three filter modes with no date inputs by default", () => {
    const html = render({});
    expect(html).toContain("Tất cả");
    expect(html).toContain("Một ngày");
    expect(html).toContain("Khoảng ngày");
    expect(html).not.toContain('type="date"');
    expect(html).not.toContain("Xóa bộ lọc");
  });

  it("renders a single date input for single mode", () => {
    const html = render({
      value: { mode: "single", date: "2026-01-20" },
      resultCount: 2,
      totalCount: 5,
    });
    expect(html.match(/type="date"/g)).toHaveLength(1);
    expect(html).toContain('value="2026-01-20"');
    expect(html).toContain("Hiển thị 2 / 5 kết quả");
    expect(html).toContain("Xóa bộ lọc");
  });

  it("renders start and end inputs for range mode", () => {
    const html = render({
      value: { mode: "range", startDate: "2026-01-01", endDate: "2026-02-01" },
      resultCount: 3,
      totalCount: 4,
    });
    expect(html.match(/type="date"/g)).toHaveLength(2);
    expect(html).toContain('value="2026-01-01"');
    expect(html).toContain('value="2026-02-01"');
    expect(html).toContain("Hiển thị 3 / 4 kết quả");
  });

  it("hides the result counter when no date is selected yet", () => {
    const html = render({ value: { mode: "single", date: "" } });
    expect(html).not.toContain("Hiển thị");
  });
});
