import type { CalendarEvent } from "../types/calendar.types";

export function eventRegistrationUrl(event: CalendarEvent): string | undefined {
  if (!event.registrationUrl || event.status === "tentative") return;
  try {
    const url = new URL(event.registrationUrl);
    return url.protocol === "https:" ? url.href : undefined;
  } catch { return; }
}
