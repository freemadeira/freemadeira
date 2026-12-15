import { useEffect } from "react";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { ink } from "@/theme/tokens";

interface PulseProps {
  children?: ReactNode;
  /** One breath in, in ms; out takes as long. */
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Something waiting or live: it breathes, slowly growing and fading. Still
 * under Reduce Motion.
 */
export function Pulse({ children, duration = 820, style }: PulseProps) {
  const calm = useReducedMotion();
  const breath = useSharedValue(0);
  useEffect(() => {
    if (!calm) {
      breath.set(
        withRepeat(
          withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }),
          -1,
          true
        )
      );
    }
  }, [breath, calm, duration]);
  const animated = useAnimatedStyle(() => ({
    opacity: 0.5 + breath.get() * 0.5,
    transform: [{ scale: 0.88 + breath.get() * 0.12 }],
  }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** A small sun-yellow dot that breathes: something is live, or on its way. */
export function LiveDot({ size = 8 }: { size?: number }) {
  return (
    <Pulse
      duration={1400}
      style={{
        backgroundColor: ink.sun,
        borderRadius: size / 2,
        height: size,
        width: size,
      }}
    />
  );
}
