import { useEffect, useState } from "react";
import { loadSheet, type SheetRow } from "../lib/sheets";
import type { CalendarEvent, CalendarEventType, CalendarMonthData } from "../types/calendar.types";

interface CalendarRequestState {
  readonly data: CalendarMonthData | null;
  readonly loading: boolean;
  readonly error: string | null;
}

const EVENT_TYPES: readonly CalendarEventType[] = ["meeting", "activity", "course", "project", "holiday"];
const EVENT_STATUSES = ["planned", "tentative", "confirmed"] as const;

/**
 * calendar 分頁的一列 → CalendarEvent。
 * 欄位：id, date (yyyy-mm-dd), title, type, description, status, time_start, time_end，
 * 另可加 location, host, registrationUrl, notice 欄。缺日期、標題或類型不符的列會略過。
 */
export function toCalendarEvent(row: SheetRow): CalendarEvent | null {
  const date = row.date?.trim();
  const type = row.type?.trim() as CalendarEventType;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !row.title || !EVENT_TYPES.includes(type)) return null;
  const status = EVENT_STATUSES.find(value => value === row.status?.trim());
  const time = [row.time_start, row.time_end].map(value => value?.trim()).filter(Boolean).join("–");
  return {
    id: row.id ? `event-${row.id}` : `event-${date}-${row.title}`,
    date,
    title: row.title,
    type,
    ...(row.description && { description: row.description }),
    ...(status && { status }),
    ...(time && { time }),
    ...(row.location && { location: row.location }),
    ...(row.host && { host: row.host }),
    ...(row.registrationUrl && { registrationUrl: row.registrationUrl.trim() }),
  };
}

export function selectMonth(rows: readonly SheetRow[], year: number, month: number): CalendarMonthData {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const monthRows = rows.filter(row => row.date?.trim().startsWith(prefix));
  const events = monthRows.map(toCalendarEvent).filter((event): event is CalendarEvent => event !== null).sort((a, b) => a.date.localeCompare(b.date));
  const notice = monthRows.find(row => row.notice?.trim())?.notice.trim();
  return { year, month, events, ...(notice && { notice }) };
}

export function useMonthlyCalendar(year: number, month: number): CalendarRequestState {
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const [state, setState] = useState<CalendarRequestState & { readonly requestKey: string }>({
    data: null,
    loading: true,
    error: null,
    requestKey: "",
  });

  useEffect(() => {
    let active = true;
    // 整張 calendar 分頁只抓一次（loadSheet 會快取），切換月份時在本地篩選。
    void loadSheet("calendar")
      .then(rows => { if (active) setState({ data: selectMonth(rows, year, month), loading: false, error: null, requestKey: monthKey }); })
      .catch(() => { if (active) setState({ data: null, loading: false, error: "這個月份暫時無法載入", requestKey: monthKey }); });
    return () => { active = false; };
  }, [month, monthKey, year]);

  if (state.requestKey !== monthKey) return { data: null, loading: true, error: null };
  return state;
}