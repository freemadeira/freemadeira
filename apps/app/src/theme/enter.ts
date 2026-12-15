import { Easing, FadeInDown } from "react-native-reanimated";

import { ENTER } from "@/theme/motion";

const ENTER_MS = 520;

/**
 * How the `index`-th block of a screen first appears: it fades in and rises
 * a little, a beat after the one before. Reanimated skips it under Reduce
 * Motion.
 */
export const enterAt = (index: number) =>
  FadeInDown.duration(ENTER_MS)
    .delay(index * ENTER.stagger * 2)
    .easing(Easing.out(Easing.cubic))
    .withInitialValues({
      opacity: 0,
      transform: [{ translateY: ENTER.distance }],
    });
