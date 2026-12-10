import { useEffect, useState } from "react";
import { ContentNotFoundError, loadLocalizedJson } from "../lib/content";
import { useI18n } from "../i18n/useI18n";
import type { CalendarEvent, CalendarEventType, CalendarMonthData } from "../types/calendar.types";

interface CalendarRequestState {
  readonly data: CalendarMonthData | null;
  readonly loading: boolean;
  readonly error: string | null;
}

const EVENT_TYPES: readonly CalendarEventType[] = ["meeting", "activity", "course", "project", "holiday"];
const EVENT_STATUSES = ["planned", "tentative", "confirmed"] as const;
const OPTIONAL_TEXT = ["time", "location", "description", "host", "registrationUrl"] as const;

const pad = (value: number) => String(value).padStart(2, "0");
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

/**
 * public/data/calendar/YYYY-MM.json 的一筆 event → CalendarEvent。
 * 必填 date (yyyy-mm-dd)、title、type；缺少或類型不符的活動會略過，其餘欄位選填。
 */
export function toCalendarEvent(value: unknown): CalendarEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  const date = text(item.date);
  const title = text(item.title);
  const type = text(item.type) as CalendarEventType | undefined;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !title || !type || !EVENT_TYPES.includes(type)) return null;
  const status = EVENT_STATUSES.find(candidate => candidate === text(item.status));
  const optional = Object.fromEntries(OPTIONAL_TEXT.flatMap(key => { const v = text(item[key]); return v ? [[key, v]] : []; }));
  return { id: text(item.id) ?? `event-${date}-${title}`, date, title, type, ...(status && { status }), ...optional };
}

/** 驗證單月檔案；只保留日期落在該月的活動並依日期排序。 */
export function parseCalendarMonth(value: unknown, year: number, month: number): CalendarMonthData {
  if (!value || typeof value !== "object" || Array.isArray(value) || !Array.isArray((value as { events?: unknown }).events)) throw new Error("Invalid calendar month");
  const root = value as { events: unknown[]; notice?: unknown };
  const prefix = `${year}-${pad(month)}-`;
  const events = root.events.map(toCalendarEvent)
    .filter((event): event is CalendarEvent => event !== null && event.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date));
  const notice = text(root.notice);
  return { year, month, events, ...(notice && { notice }) };
}

/** 只讀目前選擇的月份；尚未建立檔案的月份視為沒有公開活動。 */
export function useMonthlyCalendar(year: number, month: number): CalendarRequestState {
  const { locale, messages } = useI18n();
  const monthKey = `${year}-${pad(month)}`;
  const requestKey = `${locale}:${monthKey}`;
  const [state, setState] = useState<{ readonly data: CalendarMonthData | null; readonly failed: boolean; readonly requestKey: string }>({
    data: null,
    failed: false,
    requestKey: "",
  });

  useEffect(() => {
    let active = true;
    void loadLocalizedJson(`calendar/${monthKey}.json`, locale)
      .then(value => parseCalendarMonth(value, year, month))
      .catch(error => {
        if (error instanceof ContentNotFoundError) return { year, month, events: [] } satisfies CalendarMonthData;
        throw error;
      })
      .then(data => { if (active) setState({ data, failed: false, requestKey }); })
      .catch(() => { if (active) setState({ data: null, failed: true, requestKey }); });
    return () => { active = false; };
  }, [locale, month, monthKey, requestKey, year]);

  if (state.requestKey !== requestKey) return { data: null, loading: true, error: null };
  return { data: state.data, loading: false, error: state.failed ? messages.calendar.failed : null };
}
