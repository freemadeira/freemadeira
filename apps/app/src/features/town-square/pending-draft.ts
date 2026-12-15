import { create } from "zustand";

import type { ListingDraft } from "@/data/types";

interface PendingDraftState {
  /** A new listing waiting for its fee to be paid. */
  draft: ListingDraft | null;
  set: (draft: ListingDraft | null) => void;
}

/**
 * The listing the fee sheet publishes once its invoice is paid: the form
 * hands it over here before opening the sheet.
 */
export const usePendingDraft = create<PendingDraftState>()((set) => ({
  draft: null,
  set: (draft) => set({ draft }),
}));
