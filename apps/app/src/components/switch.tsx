import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { haptics } from "@/lib/haptics";
import { springs } from "@/theme/motion";
import { ink } from "@/theme/tokens";

const TRACK = { height: 30, width: 50 } as const;
const KNOB = 24;
const GAP = (TRACK.height - KNOB) / 2;

const styles = StyleSheet.create({
  knob: {
    borderRadius: KNOB / 2,
    height: KNOB,
    left: GAP,
    position: "absolute",
    top: GAP,
    width: KNOB,
  },
  track: {
    borderRadius: TRACK.height / 2,
    height: TRACK.height,
    width: TRACK.width,
  },
});

interface SwitchProps {
  disabled?: boolean;
  label: string;
  onChange: (value: boolean) => void;
  value: boolean;
}

/** An on/off switch: the knob springs across, the track fills with the sun. */
export function Switch({
  disabled = false,
  label,
  onChange,
  value,
}: SwitchProps) {
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.set(withSpring(value ? 1 : 0, springs.pill));
  }, [on, value]);
  const track = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      on.get(),
      [0, 1],
      [ink.fillStrong, ink.sun]
    ),
  }));
  const knob = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [ink.text, ink.sunInk]),
    transform: [{ translateX: on.get() * (TRACK.width - KNOB - GAP * 2) }],
  }));
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        haptics.light();
        onChange(!value);
      }}
      style={disabled ? { opacity: 0.4 } : null}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}
