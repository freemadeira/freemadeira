import type { Locale } from "@freemadeira/i18n";
import { create } from "zustand";

export type LanguageSetting = "system" | Locale;

interface SettingsState {
  /** Confetti and the day's name on special Bitcoin days. */
  bitcoinDays: boolean;
  /** A soft haptic when a message arrives while the app is open. */
  buzz: boolean;
  /** Town Square's disclaimer, accepted once. */
  disclaimerAccepted: boolean;
  language: LanguageSetting;
  /** The day (YYYY-MM-DD) the Bitcoin-day animation last played. */
  lastBitcoinDay: string | null;
  notifications: boolean;
  /** Whether the soft "turn on notifications?" card has had its answer. */
  notificationsAsked: boolean;
  set: (patch: Partial<Omit<SettingsState, "set">>) => void;
}

/**
 * The person's settings, all on by default. In memory for now: they are
 * kept on the device once storage lands.
 */
export const useSettings = create<SettingsState>()((set) => ({
  bitcoinDays: true,
  buzz: true,
  disclaimerAccepted: false,
  language: "system",
  lastBitcoinDay: null,
  notifications: true,
  notificationsAsked: false,
  set: (patch) => set(patch),
}));
