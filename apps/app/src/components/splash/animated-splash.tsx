import { Canvas, Group } from "@shopify/react-native-skia";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
} from "react-native-reanimated";

import { SplashGrains } from "@/components/splash/splash-grains";
import { SplashLockup } from "@/components/splash/splash-lockup";
import type { AnimatedSplashProps } from "@/components/splash/types";
import { splashColors } from "@/features/splash/colors";
import { splashStage } from "@/features/splash/stage.ts";
import { lockupAt, splashExitAt } from "@/features/splash/timeline.ts";
import { useSplashClock } from "@/features/splash/use-splash-clock";

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: splashColors.night,
  },
});

/**
 * The launch overlay: golden dust gathers into Madeira, Porto Santo and the
 * Desertas, the islands rise into the FREE Madeira logo, and the
 * crisp lockup takes over with a sun glow. It rests there until `ready`,
 * fades into the night, then lifts off whatever screen is waiting behind it.
 * The router renders underneath the whole time, so nothing here blocks
 * startup. Under Reduce Motion the lockup just fades in.
 */
export function AnimatedSplash({
  mode = "launch",
  onGone,
  onReady,
  ready,
}: AnimatedSplashProps) {
  const calm = useReducedMotion();
  const { height, width } = useWindowDimensions();
  const { elapsed, grainMs, leftAt } = useSplashClock({ calm, onGone, ready });
  const stage = splashStage(width, height);

  const coverStyle = useAnimatedStyle(() => ({
    opacity: splashExitAt(elapsed.get(), leftAt.get()).cover,
  }));
  const content = useDerivedValue(
    () => splashExitAt(elapsed.get(), leftAt.get()).content
  );
  const lockup = useDerivedValue(() => lockupAt(elapsed.get(), calm).lockup);
  const glow = useDerivedValue(() => lockupAt(elapsed.get(), calm).glow);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onReady}
      style={[
        styles.cover,
        // A launch swallows taps: the router is live underneath and a stray
        // one would hit a control nobody can see yet. A replay lets them through.
        { pointerEvents: mode === "launch" ? "auto" : "none" },
        coverStyle,
      ]}
    >
      <StatusBar style="light" />
      <Canvas style={StyleSheet.absoluteFill}>
        <Group opacity={content}>
          {calm ? null : <SplashGrains grainMs={grainMs} stage={stage} />}
          <SplashLockup glow={glow} lockup={lockup} placement={stage.lockup} />
        </Group>
      </Canvas>
    </Animated.View>
  );
}
