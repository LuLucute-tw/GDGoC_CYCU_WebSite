import { eventRegistrationUrl } from "../../../lib/event-registration";
import { useMemo, useState } from "react";
import { useMonthlyCalendar } from "../../../hooks/useMonthlyCalendar";
import type { CalendarEvent } from "../../../types/calendar.types";
import { SiteSection } from "../../../components/layout/SiteSection";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../i18n/useI18n";

const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function CalendarSection() {
  const today = useMemo(() => new Date(), []);
  const { messages } = useI18n();
  const text = messages.calendar;
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const year = cursor.getFullYear();
  const month = cursor.getMonth() + 1;
  const { data, loading, error } = useMonthlyCalendar(year, month);
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) => index < firstWeekday ? null : index - firstWeekday + 1);
  const eventsByDay = new Map<string, readonly CalendarEvent[]>();
  for (const event of data?.events ?? []) {
    const existing = eventsByDay.get(event.date) ?? [];
    eventsByDay.set(event.date, [...existing, event]);
  }
  const moveMonth = (offset: number) => setCursor(new Date(year, month - 1 + offset, 1));
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;

  return <SiteSection
    id="calendar"
    className="calendar-section"
    eyebrow="05 / CALENDAR"
    title={text.title}
    description={text.description}
  >
    {data?.notice && <p className="calendar-notice">{data.notice}</p>}
    <div className="calendar-layout">
      <div className="calendar-panel">
        <div className="calendar-toolbar">
          <Button onClick={() => moveMonth(-1)} aria-label={text.previousMonth}>←</Button>
          <div>
            <strong>{year}</strong>
            <h3>{new Intl.DateTimeFormat(messages.dateLocale, { month: "long" }).format(cursor)}</h3>
          </div>
          <Button onClick={() => moveMonth(1)} aria-label={text.nextMonth}>→</Button>
        </div>
        <div className="calendar-weekdays">
          {weekdays.map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className={`calendar-grid ${loading ? "is-loading" : ""}`}>
          {cells.map((day, index) => {
            if (day === null) return <span className="calendar-day is-empty" key={`empty-${index}`} />;
            const key = dateKey(year, month, day);
            const events = eventsByDay.get(key) ?? [];
            const isToday = isCurrentMonth && day === today.getDate();
            const className = `calendar-day ${isToday ? "is-today" : ""} ${events.length ? "has-event" : ""}`;
            const content = <>
              <b>{day}</b>
              {events.slice(0, 2).map(event => <i className={`event-dot event-dot--${event.type}`} title={event.title} key={event.id} />)}
            </>;
            const linked = events.filter(event => eventRegistrationUrl(event));
            if (linked.length === 1) return <a
              className={`${className} calendar-day--linked`}
              key={key}
              href={eventRegistrationUrl(linked[0])}
              target="_blank"
              rel="noopener noreferrer"
              aria-current={isToday ? "date" : undefined}
              aria-label={text.registerDay(key, linked[0].title)}
            >
              {content}
              <span className="calendar-link-arrow" aria-hidden="true">↗</span>
            </a>;
            return <span className={className} key={key} aria-current={isToday ? "date" : undefined}>
              {content}
              {linked.map(event => <a
                className="calendar-event-link"
                key={event.id}
                href={eventRegistrationUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
              >{event.title} ↗</a>)}
            </span>;
          })}
        </div>
      </div>
      <aside className="calendar-agenda">
        <div className="agenda-label">
          <span>MONTHLY LOG</span>
          <strong>{String(month).padStart(2, "0")} / {year}</strong>
        </div>
        {loading && <p className="agenda-state">LOADING MONTH DATA...</p>}
        {error && <p className="agenda-state">{error}</p>}
        {!loading && !error && (data?.events.length ? data.events.map((event) => <article className="agenda-item" key={event.id}>
          <time dateTime={event.date}>{event.date.slice(5).replace("-", ".")}</time>
          <div>
            <span>{event.type.toUpperCase()}</span>
            <h4>
              {event.title}
              {event.status === "tentative" && <span className="event-tentative">{text.tentative}</span>}
            </h4>
            {event.host && <p>{text.host(event.host)}</p>}
            {(event.time || event.location) && <p>{[event.time, event.location].filter(Boolean).join(" · ")}</p>}
            <small>{event.description}</small>
            {eventRegistrationUrl(event) && <a
              className="event-registration"
              href={eventRegistrationUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
            >{text.register} ↗</a>}
          </div>
        </article>) : <p className="agenda-state">{text.empty}</p>)}
      </aside>
    </div>
  </SiteSection>;
}
