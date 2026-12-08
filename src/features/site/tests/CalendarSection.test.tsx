import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarSection } from "../components/CalendarSection";
import { clearSheetCache, type SheetRow } from "../../../lib/sheets";
import { sheetFetch } from "../../../test/sheets";

/** calendar 分頁至少要有一列，否則 loadSheet 視為讀取失敗；這列落在測試不會顯示的月份。 */
const unrelatedRow: SheetRow = { id: "later", date: "2026-11-20", title: "期末成果發表", type: "activity" };

describe("CalendarSection", () => {
  const fetchMock = vi.fn(sheetFetch({ calendar: [unrelatedRow] }));

  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 8, 14, 12));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    clearSheetCache();
    fetchMock.mockClear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("opens on the current month and marks today", async () => {
    render(<CalendarSection />);

    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByText("9月")).toBeInTheDocument();
    expect(screen.getByText("14").closest(".calendar-day")).toHaveClass("is-today");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("sheet=calendar")));
  });

  // 行事曆改由 Google Sheets 的 calendar 分頁提供：整張分頁只抓一次（loadSheet 快取），換月在本地篩選。
  it("loads the calendar sheet once and switches months locally", async () => {
    render(<CalendarSection />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await screen.findByText("本月尚無公開活動。");

    fireEvent.click(screen.getByRole("button", { name: "下一個月" }));

    expect(screen.getByText("10月")).toBeInTheDocument();
    await screen.findByText("本月尚無公開活動。");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("links published registration dates but not tentative or unsafe links", async () => {
    vi.stubGlobal("fetch", vi.fn(sheetFetch({ calendar: [
      { id: "open", date: "2026-09-16", title: "期初社大", type: "activity", status: "confirmed", registrationUrl: "https://gdg.community.dev/events/example/" },
      { id: "pending", date: "2026-09-23", title: "待定活動", type: "activity", status: "tentative", registrationUrl: "https://gdg.community.dev/events/pending/" },
      { id: "unsafe", date: "2026-09-30", title: "未公布活動", type: "course", registrationUrl: "javascript:alert(1)" },
    ] })));
    render(<CalendarSection />);
    const dateLink = await screen.findByRole("link", { name: "2026-09-16 期初社大：開啟活動報名頁（新分頁）" });
    expect(dateLink).toHaveAttribute("href", "https://gdg.community.dev/events/example/");
    expect(dateLink).toHaveAttribute("target", "_blank");
    expect(screen.getByText("23").closest(".calendar-day")?.tagName).toBe("SPAN");
    expect(screen.getByText("30").closest(".calendar-day")?.tagName).toBe("SPAN");
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
