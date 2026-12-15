import { useEffect, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

const COUNT_MS = 900;

/** Ease out: fast at first, settling on the number. */
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * A number that counts up from zero the first time it shows, after `delay`
 * ms. Under Reduce Motion it is just the number.
 */
export function useCountUp(target: number, delay = 0): number {
  const calm = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (calm) {
      return;
    }
    const state = { frame: 0, start: 0 };
    const tick = (now: number) => {
      if (state.start === 0) {
        state.start = now + delay;
      }
      const t = Math.min(Math.max((now - state.start) / COUNT_MS, 0), 1);
      setValue(Math.round(easeOut(t) * target));
      if (t < 1) {
        state.frame = requestAnimationFrame(tick);
      }
    };
    state.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(state.frame);
  }, [calm, delay, target]);

  return calm ? target : value;
}
