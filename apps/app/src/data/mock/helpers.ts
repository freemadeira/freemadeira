import type { Locale } from "@freemadeira/i18n";

/** A field written in both languages, as freehub stores it. */
export type Localized = Record<Locale, string>;

export const l = (en: string, pt: string): Localized => ({ en, pt });

/** A date-time `days` from today at `hours`:`minutes`, local time, as ISO. */
export const at = (days: number, hours = 12, minutes = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

/** `minutes` ago, as ISO. */
export const ago = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

/** Days from today to the next `weekday` (0 Sunday … 6 Saturday), `weeks` later. */
export const nextWeekday = (weekday: number, weeks = 0): number => {
  const today = new Date().getDay();
  const ahead = (weekday - today + 7) % 7 || 7;
  return ahead + weeks * 7;
};

/** A fake npub, stable for a seed. */
export const fakeNpub = (seed: string): string => {
  const alphabet = "023456789acdefghjklmnpqrstuvwxyz";
  const chars = Array.from({ length: 58 }, (_, index) => {
    const code = (seed.codePointAt(index % seed.length) ?? 0) * (index + 7);
    return alphabet[code % alphabet.length];
  });
  return `npub1${chars.join("")}`;
};
