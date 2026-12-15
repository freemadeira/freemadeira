import { create } from "zustand";

import { haptics } from "@/lib/haptics";

export type ToastKind = "error" | "info" | "success" | "xp";

export interface Toast {
  id: number;
  kind: ToastKind;
  /** For "xp": the points earned. */
  points?: number;
  text: string;
}

export type CelebrationSize = "big" | "small";

export interface Celebration {
  id: number;
  size: CelebrationSize;
}

interface FeedbackState {
  /** The name of the Bitcoin day on screen, if one is. */
  bitcoinDay: string | null;
  celebration: Celebration | null;
  clearToast: (id: number) => void;
  toast: Toast | null;
}

const counter = { value: 0 };
const nextId = () => {
  counter.value += 1;
  return counter.value;
};

/** The one toast and the one confetti burst on screen, shown by hosts in the root layout. */
export const useFeedback = create<FeedbackState>()((set) => ({
  bitcoinDay: null,
  celebration: null,
  clearToast: (id) =>
    set(({ toast }) => (toast?.id === id ? { toast: null } : {})),
  toast: null,
}));

/** A short message at the top of the screen, with the haptic that matches it. */
export const showToast = (
  text: string,
  kind: ToastKind = "info",
  points?: number
) => {
  if (kind === "error") {
    haptics.warning();
  } else if (kind === "success" || kind === "xp") {
    haptics.success();
  }
  useFeedback.setState({ toast: { id: nextId(), kind, points, text } });
};

/** Confetti, for real moments only: a donation, a Bitcoin day, XP earned. */
export const celebrate = (size: CelebrationSize = "big") => {
  useFeedback.setState({ celebration: { id: nextId(), size } });
};
