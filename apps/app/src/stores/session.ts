import { create } from "zustand";

import type { Profile } from "@/data/types";

/** How the account signs: keys made here, a signer app, a pasted key, or a browser extension. */
export type SignInMethod = "created" | "extension" | "nsec" | "remote";

export interface Account {
  /** Only keys created in the app need a backup. */
  backedUp: boolean;
  method: SignInMethod;
  profile: Profile;
}

interface SessionState {
  account: Account | null;
  /** Place ids pinned as favourites. */
  favourites: readonly string[];
  markBackedUp: () => void;
  signIn: (account: Account) => void;
  signOut: () => void;
  toggleFavourite: (placeId: string) => boolean;
}

/**
 * Who is signed in, on a fake signer for now: no keys are made or stored
 * yet. One account per device.
 */
export const useSession = create<SessionState>()((set, get) => ({
  account: null,
  favourites: ["miradouro", "porta-pintada"],
  markBackedUp: () =>
    set(({ account }) => ({
      account: account ? { ...account, backedUp: true } : null,
    })),
  signIn: (account) => set({ account }),
  signOut: () => set({ account: null }),
  toggleFavourite: (placeId) => {
    const pinned = get().favourites.includes(placeId);
    set(({ favourites }) => ({
      favourites: pinned
        ? favourites.filter((id) => id !== placeId)
        : [...favourites, placeId],
    }));
    return !pinned;
  },
}));

export const useSignedIn = () => useSession(({ account }) => account !== null);
