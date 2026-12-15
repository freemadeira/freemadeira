import type { Locale } from "@freemadeira/i18n";

/**
 * Numbers, money and dates for people in Portugal and English readers.
 * Dates are shown in Madeira's time, whatever the device's zone.
 */

const TAGS: Record<Locale, string> = { en: "en-GB", pt: "pt-PT" };
const ZONE = "Atlantic/Madeira";

export const SATS_PER_BTC = 100_000_000;

export const formatNumber = (value: number, locale: Locale) =>
  new Intl.NumberFormat(TAGS[locale]).format(value);

/** "21 000 sats" */
export const formatSats = (sats: number, locale: Locale) =>
  `${formatNumber(sats, locale)} sats`;

/** "€12.40", "12,40 €" */
export const formatEur = (euros: number, locale: Locale) =>
  new Intl.NumberFormat(TAGS[locale], {
    currency: "EUR",
    maximumFractionDigits: euros < 100 ? 2 : 0,
    minimumFractionDigits: euros < 100 ? 2 : 0,
    style: "currency",
  }).format(euros);

export const satsToEur = (sats: number, rate: number) =>
  (sats / SATS_PER_BTC) * rate;

export const eurToSats = (euros: number, rate: number) =>
  Math.round((euros / rate) * SATS_PER_BTC);

const part = (
  iso: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(TAGS[locale], { timeZone: ZONE, ...options }).format(
    new Date(iso)
  );

/** An event's date in pieces, for a card: Fri · 18 · Dec · 19:00. */
export const eventDate = (iso: string, locale: Locale) => ({
  day: part(iso, locale, { day: "numeric" }),
  month: part(iso, locale, { month: "short" }).replace(".", ""),
  time: part(iso, locale, {
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
  }),
  weekday: part(iso, locale, { weekday: "short" }).replace(".", ""),
});

/** "Friday, 18 December" */
export const longDate = (iso: string, locale: Locale) =>
  part(iso, locale, { day: "numeric", month: "long", weekday: "long" });

/** "18 Dec 2026" */
export const shortDate = (iso: string, locale: Locale) =>
  part(iso, locale, { day: "numeric", month: "short", year: "numeric" });

/** "Nov 2026" */
export const monthYear = (iso: string, locale: Locale) =>
  part(iso, locale, { month: "short", year: "numeric" }).replace(".", "");

/** "19:00" */
export const clock = (iso: string, locale: Locale) =>
  part(iso, locale, { hour: "2-digit", hour12: false, minute: "2-digit" });

/** "45 min", "1 h 30", "10 h" */
export const duration = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0
    ? `${hours} h`
    : `${hours} h ${String(rest).padStart(2, "0")}`;
};

/** How long ago, compactly: "now", "5 min", "3 h", "2 d", then the date. */
export const ago = (iso: string, locale: Locale, now = Date.now()) => {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) {
    return locale === "pt" ? "agora" : "now";
  }
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} h`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days} d`;
  }
  return part(iso, locale, { day: "numeric", month: "short" }).replace(".", "");
};

/** Whether `iso` falls on today, in Madeira. */
export const isToday = (iso: string, now = new Date()) =>
  part(iso, "en", { dateStyle: "short" }) ===
  part(now.toISOString(), "en", { dateStyle: "short" });

/** Today as "MM-DD", in Madeira. */
export const todayKey = (now = new Date()) => {
  const month = part(now.toISOString(), "en", { month: "2-digit" });
  const day = part(now.toISOString(), "en", { day: "2-digit" });
  return `${month}-${day}`;
};

/** Today as "YYYY-MM-DD", in Madeira. */
export const dayKey = (now = new Date()) =>
  `${part(now.toISOString(), "en", { year: "numeric" })}-${todayKey(now)}`;

/** The first `head` and last `tail` characters, for keys and invoices. */
export const middleEllipsis = (value: string, head = 12, tail = 8) =>
  value.length <= head + tail + 1
    ? value
    : `${value.slice(0, head)}…${value.slice(-tail)}`;

/** Today's number in the year, 1 to 366: picks the fact of the day. */
export const dayOfYear = (now = new Date()) => {
  const start = new Date(now.getFullYear(), 0, 0).getTime();
  return Math.floor((now.getTime() - start) / 86_400_000);
};
