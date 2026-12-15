import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import {
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useChrome } from "@/components/chrome";
import { durations } from "@/theme/motion";

/** Scrolled this far from the top, the chrome may start to hide. */
const TOP_ZONE = 48;
/** A move this big in one event counts as a change of direction. */
const THRESHOLD = 6;

/**
 * Scroll state for a screen's chrome: how far it has scrolled, and whether
 * the floating tab bar should tuck away (scrolling down) or come back
 * (scrolling up, or near the top). Inside the tabs it drives the shared bar.
 */
export function useScrollChrome() {
  const chrome = useChrome();
  const scrollY = useSharedValue(0);
  const local = useSharedValue(0);
  const hidden = chrome?.tabBarHidden ?? local;
  const last = useSharedValue(0);

  // Coming back to a screen brings the bar back.
  useFocusEffect(
    useCallback(() => {
      hidden.set(withTiming(0, { duration: durations.base }));
    }, [hidden])
  );

  const onScroll = useAnimatedScrollHandler((event) => {
    const { y } = event.contentOffset;
    const delta = y - last.get();
    const tucked = hidden.get() > 0.5;
    const shouldHide = y > TOP_ZONE && delta > THRESHOLD;
    const shouldShow = y <= TOP_ZONE || delta < -THRESHOLD;
    if (shouldHide && !tucked) {
      hidden.set(withTiming(1, { duration: durations.slow }));
    } else if (shouldShow && tucked) {
      hidden.set(withTiming(0, { duration: durations.base }));
    }
    last.set(y);
    scrollY.set(y);
  });

  return { hidden, onScroll, scrollY };
}
