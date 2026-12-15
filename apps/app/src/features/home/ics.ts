/**
 * An event as an iCalendar file, for the web, where there's no system
 * calendar dialog to hand it to.
 */

export interface IcsEvent {
  description: string;
  /** ISO date-time. */
  end: string;
  id: string;
  link?: string;
  location: string;
  /** ISO date-time. */
  start: string;
  title: string;
}

/** "2026-12-18T19:00:00.000Z" → "20261218T190000Z" */
export const icsStamp = (iso: string) =>
  new Date(iso)
    .toISOString()
    .replaceAll(/[-:]/gu, "")
    .replace(/\.\d{3}/u, "");

/** Escapes text the way RFC 5545 asks: backslashes, commas, semicolons, newlines. */
export const icsText = (text: string) =>
  text
    .replaceAll("\\", "\\\\")
    .replaceAll(";", String.raw`\;`)
    .replaceAll(",", String.raw`\,`)
    .replaceAll(/\r?\n/gu, String.raw`\n`);

/** One event in one calendar, lines joined with CRLF. */
export const eventIcs = (event: IcsEvent, now: string) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FREE Madeira//App//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.id}@freemadeira.org`,
    `DTSTAMP:${icsStamp(now)}`,
    `DTSTART:${icsStamp(event.start)}`,
    `DTEND:${icsStamp(event.end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `LOCATION:${icsText(event.location)}`,
    `DESCRIPTION:${icsText(event.description)}`,
    ...(event.link ? [`URL:${event.link}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
