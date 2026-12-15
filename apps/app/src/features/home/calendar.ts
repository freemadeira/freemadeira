import { createEventInCalendarAsync } from "expo-calendar/legacy";

import type { AppEvent } from "@/data/types";

export type CalendarResult = "added" | "cancelled" | "downloaded" | "failed";

/**
 * Hands the event to the system's own "new event" screen, prefilled: no
 * calendar permission needed, and the person picks the calendar.
 */
export async function addToCalendar(event: AppEvent): Promise<CalendarResult> {
  try {
    const { action } = await createEventInCalendarAsync({
      endDate: new Date(event.end),
      location: `${event.location.name}, ${event.location.address}`,
      notes: event.link
        ? `${event.description}\n\n${event.link}`
        : event.description,
      startDate: new Date(event.start),
      title: event.title,
    });
    return action === "canceled" ? "cancelled" : "added";
  } catch {
    return "failed";
  }
}
