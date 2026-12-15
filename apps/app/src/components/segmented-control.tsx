import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { springs } from "@/theme/motion";
import { ink } from "@/theme/tokens";

const INSET = 4;
const HEIGHT = 44;

const styles = StyleSheet.create({
  item: { alignItems: "center", flex: 1, justifyContent: "center" },
  pill: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: (HEIGHT - INSET * 2) / 2,
    bottom: INSET,
    left: INSET,
    position: "absolute",
    top: INSET,
  },
  track: {
    backgroundColor: ink.fill,
    borderRadius: HEIGHT / 2,
    flexDirection: "row",
    height: HEIGHT,
    padding: INSET,
  },
});

export interface Segment<Key extends string> {
  key: Key;
  label: string;
}

interface SegmentedControlProps<Key extends string> {
  onChange: (key: Key) => void;
  segments: readonly Segment<Key>[];
  value: Key;
}

/** Two to four options side by side, with a pill that slides to the chosen one. */
export function SegmentedControl<Key extends string>({
  onChange,
  segments,
  value,
}: SegmentedControlProps<Key>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(
    segments.findIndex((segment) => segment.key === value),
    0
  );
  const itemWidth = width > 0 ? (width - INSET * 2) / segments.length : 0;
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(index * itemWidth, springs.pill) }],
    width: itemWidth,
  }));
  const onLayout = (event: LayoutChangeEvent) =>
    setWidth(event.nativeEvent.layout.width);

  return (
    <View accessibilityRole="tablist" onLayout={onLayout} style={styles.track}>
      {itemWidth > 0 ? <Animated.View style={[styles.pill, pill]} /> : null}
      {segments.map((segment) => {
        const active = segment.key === value;
        return (
          <PressableScale
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            haptic="selection"
            key={segment.key}
            onPress={() => onChange(segment.key)}
            scaleTo={1}
            style={styles.item}
          >
            <Text
              numberOfLines={1}
              style={{ fontSize: 14 }}
              tabular
              tone={active ? "default" : "muted"}
              weight={active ? "semibold" : "medium"}
            >
              {segment.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
