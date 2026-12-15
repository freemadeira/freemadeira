import { StyleSheet } from "react-native";

import { Glass } from "@/components/glass";
import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { useCountUp } from "@/hooks/use-count-up";
import { radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.tile,
    gap: 2,
    minHeight: 84,
    overflow: "hidden",
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
});

interface StatTileProps {
  /** When it starts counting, in ms. */
  delay: number;
  label: string;
  onPress: () => void;
  value: number;
}

/** One of Home's four numbers, counting up the first time it shows. */
export function StatTile({ delay, label, onPress, value }: StatTileProps) {
  const shown = useCountUp(value, delay);
  return (
    <PressableScale
      accessibilityLabel={`${value} ${label}`}
      accessibilityRole="button"
      haptic="selection"
      onPress={onPress}
      style={{ flex: 1 }}
    >
      <Glass style={styles.tile} tone="dark">
        <Text
          style={{ fontSize: 24, letterSpacing: -0.6 }}
          tabular
          weight="bold"
        >
          {shown}
        </Text>
        <Text
          numberOfLines={2}
          style={{ fontSize: 11, lineHeight: 14 }}
          tone="muted"
        >
          {label}
        </Text>
      </Glass>
    </PressableScale>
  );
}
