import type { ReactNode } from "react";
import { Pressable } from "react-native";
import type {
  GestureResponderEvent,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import {
  createAnimatedComponent,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { haptics } from "@/lib/haptics";
import type { HapticKind } from "@/lib/haptics";
import { durations, PRESS_SCALE, springs } from "@/theme/motion";

const AnimatedPressable = createAnimatedComponent(Pressable);

/** How much a pressed surface dims. */
const PRESS_DIM = 0.08;

type PressableScaleProps = Omit<PressableProps, "children" | "style"> & {
  children?: ReactNode;
  /** The feedback on press; `false` for none. */
  haptic?: HapticKind | false;
  /** How far it shrinks while held. */
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Anything tappable: it shrinks and dims a little while held, springs back,
 * and answers with a haptic.
 */
export function PressableScale({
  children,
  haptic = "light",
  onPress,
  onPressIn,
  onPressOut,
  scaleTo = PRESS_SCALE,
  style,
  ...props
}: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({
    opacity: 1 - pressed.get() * PRESS_DIM,
    transform: [{ scale: 1 - (1 - scaleTo) * pressed.get() }],
  }));

  const handlePressIn = (event: GestureResponderEvent) => {
    pressed.set(withTiming(1, { duration: durations.press }));
    onPressIn?.(event);
  };
  const handlePressOut = (event: GestureResponderEvent) => {
    pressed.set(withSpring(0, springs.press));
    onPressOut?.(event);
  };
  const handlePress = (event: GestureResponderEvent) => {
    if (haptic) {
      haptics[haptic]();
    }
    onPress?.(event);
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animated]}
      {...props}
    >
      {children}
    </AnimatedPressable>
  );
}
