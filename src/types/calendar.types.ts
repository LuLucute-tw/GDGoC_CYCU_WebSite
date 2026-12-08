export type CalendarEventType = "meeting" | "activity" | "course" | "project" | "holiday";

export interface CalendarEvent {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly type: CalendarEventType;
  readonly time?: string;
  readonly location?: string;
  readonly description?: string;
  readonly host?: string;
  readonly status?: "planned" | "tentative" | "confirmed";
  readonly registrationUrl?: string;
}

export interface CalendarMonthData {
  readonly year: number;
  readonly month: number;
  readonly events: readonly CalendarEvent[];
  readonly notice?: string;
}
