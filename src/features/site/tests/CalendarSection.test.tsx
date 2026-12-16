import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarSection } from "../components/CalendarSection";

const emptyMonth = (year: number, month: number) => ({ year, month, events: [] });

describe("CalendarSection", () => {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const match = String(input).match(/(\d{4})-(\d{2})\.json$/);
    const body = emptyMonth(Number(match?.[1]), Number(match?.[2]));
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: new Headers({ "content-type": "application/json" }),
      json: () => Promise.resolve(body),
    } as Response);
  });

  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 8, 14, 12));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    fetchMock.mockClear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("opens on the current month and marks today", async () => {
    render(<CalendarSection />);

    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByText("9月")).toBeInTheDocument();
    expect(screen.getByText("14").closest(".calendar-day")).toHaveClass("is-today");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("https://static.gdg-cycu.org/data/calendar/2026-09.json", expect.any(Object)));
  });

  it("fetches only the newly selected month file", async () => {
    render(<CalendarSection />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: "下一個月" }));

    await waitFor(() => expect(fetchMock).toHaveBeenLastCalledWith("https://static.gdg-cycu.org/data/calendar/2026-10.json", expect.any(Object)));
    expect(screen.getByText("10月")).toBeInTheDocument();
  });

  it("links published registration dates but not tentative or unsafe links", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ year: 2026, month: 9, events: [
      { id: "open", date: "2026-09-16", title: "期初社大", type: "activity", status: "confirmed", registrationUrl: "https://gdg.community.dev/events/example/" },
      { id: "pending", date: "2026-09-23", title: "待定活動", type: "activity", status: "tentative", registrationUrl: "https://gdg.community.dev/events/pending/" },
      { id: "unsafe", date: "2026-09-30", title: "未公布活動", type: "course", registrationUrl: "javascript:alert(1)" }
    ] }), { headers: { "content-type": "application/json" } }))));
    render(<CalendarSection />);
    const dateLink = await screen.findByRole("link", { name: "2026-09-16 期初社大：開啟活動報名頁（新分頁）" });
    expect(dateLink).toHaveAttribute("href", "https://gdg.community.dev/events/example/");
    expect(dateLink).toHaveAttribute("target", "_blank");
    expect(screen.getByText("23").closest(".calendar-day")?.tagName).toBe("SPAN");
    expect(screen.getByText("30").closest(".calendar-day")?.tagName).toBe("SPAN");
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
