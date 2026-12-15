import { create } from "zustand";

/** Which fake data the mock source serves. */
export type Dataset = "empty" | "normal" | "worst";

interface DevState {
  dataset: Dataset;
  /** Make today a Bitcoin day, to see its animation. */
  forceBitcoinDay: boolean;
  /** How long every mock request takes, in ms. */
  latency: number;
  set: (patch: Partial<Omit<DevState, "set">>) => void;
}

/** The dev menu's switches, for building the UI on fake data. */
export const useDev = create<DevState>()((set) => ({
  dataset: "normal",
  forceBitcoinDay: false,
  latency: 350,
  set: (patch) => set(patch),
}));
