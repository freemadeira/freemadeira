import { useEffect } from "react";
import type { DimensionValue, StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { ink } from "@/theme/tokens";

interface SkeletonProps {
  height: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  width?: DimensionValue;
}

/** A placeholder block that breathes while there's nothing cached to show. */
export function Skeleton({
  height,
  radius = 12,
  style,
  width = "100%",
}: SkeletonProps) {
  const calm = useReducedMotion();
  const breath = useSharedValue(0);
  useEffect(() => {
    if (!calm) {
      breath.set(
        withRepeat(
          withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }),
          -1,
          true
        )
      );
    }
  }, [breath, calm]);
  const animated = useAnimatedStyle(() => ({
    opacity: 0.55 + breath.get() * 0.45,
  }));
  return (
    <Animated.View
      style={[
        { backgroundColor: ink.fill, borderRadius: radius, height, width },
        animated,
        style,
      ]}
    />
  );
}
