import type { LucideIcon } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { durations } from "@/theme/motion";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
  },
});

interface ChipProps {
  /** A number after the label, like a result count. */
  count?: number;
  icon?: LucideIcon;
  label: string;
  onPress: () => void;
  selected: boolean;
}

/** A filter chip: quiet when off, the sun when on, with a selection tick. */
export function Chip({
  count,
  icon: Icon,
  label,
  onPress,
  selected,
}: ChipProps) {
  const on = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    on.set(withTiming(selected ? 1 : 0, { duration: durations.fast }));
  }, [on, selected]);
  const animated = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [ink.fill, ink.sun]),
  }));
  const color = selected ? ink.sunInk : ink.text;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      haptic="selection"
      onPress={onPress}
    >
      <Animated.View style={[styles.chip, animated]}>
        {Icon ? <Icon color={color} size={15} strokeWidth={2} /> : null}
        <Text style={{ color, fontSize: 14 }} weight="medium">
          {label}
        </Text>
        {count === undefined ? null : (
          <Text
            style={{ color, fontSize: 14, opacity: 0.6 }}
            tabular
            weight="medium"
          >
            {count}
          </Text>
        )}
      </Animated.View>
    </PressableScale>
  );
}
