import type { AppEvent } from "@/data/types";
import { eventIcs } from "@/features/home/ics";

export type CalendarResult = "added" | "cancelled" | "downloaded" | "failed";

const nowIso = () => new Date().toISOString();

/** On the web: downloads an .ics file, which every calendar app opens. */
export function addToCalendar(event: AppEvent): Promise<CalendarResult> {
  try {
    const ics = eventIcs(
      {
        description: event.description,
        end: event.end,
        id: event.id,
        link: event.link,
        location: `${event.location.name}, ${event.location.address}`,
        start: event.start,
        title: event.title,
      },
      nowIso()
    );
    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${event.id}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    return Promise.resolve("downloaded");
  } catch {
    return Promise.resolve("failed");
  }
}
