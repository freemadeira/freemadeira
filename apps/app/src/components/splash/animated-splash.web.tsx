import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import {
  LOCKUP_SVG_RATIO,
  SplashLockupSvg,
} from "@/components/splash/splash-lockup-svg";
import type { AnimatedSplashProps } from "@/components/splash/types";
import { splashColors } from "@/features/splash/colors";
import { splashExitAt } from "@/features/splash/timeline.ts";
import { useSplashClock } from "@/features/splash/use-splash-clock";

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    backgroundColor: splashColors.night,
    justifyContent: "center",
    // A touch above the middle, where the native one sits.
    paddingBottom: "6%",
  },
  lockup: {
    aspectRatio: LOCKUP_SVG_RATIO,
    maxWidth: 340,
    width: "80%",
  },
});

/**
 * The web's splash: the calm version, with no particles, so the page never
 * waits for Skia's CanvasKit download. The lockup is in the static HTML from
 * the first paint, so there is nothing to fade in; once the app is ready it
 * fades into the night and lifts off the page.
 */
export function AnimatedSplash({
  mode = "launch",
  onGone,
  onReady,
  ready,
}: AnimatedSplashProps) {
  const { elapsed, leftAt } = useSplashClock({ calm: true, onGone, ready });
  const coverStyle = useAnimatedStyle(() => ({
    opacity: splashExitAt(elapsed.get(), leftAt.get()).cover,
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: splashExitAt(elapsed.get(), leftAt.get()).content,
  }));
  return (
    <Animated.View
      aria-hidden
      onLayout={onReady}
      style={[
        styles.cover,
        { pointerEvents: mode === "launch" ? "auto" : "none" },
        coverStyle,
      ]}
    >
      <Animated.View style={[styles.lockup, contentStyle]}>
        <View style={StyleSheet.absoluteFill}>
          <SplashLockupSvg />
        </View>
      </Animated.View>
    </Animated.View>
  );
}
