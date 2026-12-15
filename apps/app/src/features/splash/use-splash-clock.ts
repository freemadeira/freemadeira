import { useFrameCallback, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import {
  ASSEMBLED_MS,
  splashCanLeave,
  splashExitAt,
} from "@/features/splash/timeline.ts";

/** A frame longer than this counts as this long, so a hitch at launch slows the splash rather than skipping it. */
const LONGEST_FRAME_MS = 50;

interface SplashClockOptions {
  /** No particles: the lockup fades in and may leave sooner. */
  calm: boolean;
  onGone: () => void;
  ready: boolean;
}

/**
 * The splash's own time, counted on the UI thread from its first frame.
 * `elapsed` runs until the splash is gone; `grainMs` is the same clock but
 * stops once the grain has handed over to the lockup, so whatever draws the
 * grain stops redrawing. `leftAt` is when it began to leave, once the app is
 * `ready` and the lockup has held. `onGone` fires once, as the exit ends.
 */
export const useSplashClock = ({ calm, onGone, ready }: SplashClockOptions) => {
  const elapsed = useSharedValue(0);
  const grainMs = useSharedValue(0);
  const leftAt = useSharedValue<number | null>(null);
  const run = useSharedValue({ gone: false, lastFrame: -1 });

  useFrameCallback((frame) => {
    "worklet";
    const { gone, lastFrame } = run.get();
    if (gone) {
      return;
    }
    const step =
      lastFrame < 0
        ? 0
        : Math.min(frame.timestamp - lastFrame, LONGEST_FRAME_MS);
    const now = elapsed.get() + step;
    elapsed.set(now);
    const grainNow = Math.min(now, ASSEMBLED_MS);
    if (grainNow !== grainMs.get()) {
      grainMs.set(grainNow);
    }
    if (
      leftAt.get() === null &&
      splashCanLeave({ calm, elapsed: now, ready })
    ) {
      leftAt.set(now);
    }
    const finished = splashExitAt(now, leftAt.get()).done;
    run.set({ gone: finished, lastFrame: frame.timestamp });
    if (finished) {
      scheduleOnRN(onGone);
    }
  });

  return { elapsed, grainMs, leftAt };
};
