import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { Glass } from "@/components/glass";
import { PressableScale } from "@/components/pressable-scale";
import type { HapticKind } from "@/lib/haptics";
import { HIT, ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  badge: {
    backgroundColor: ink.sun,
    borderRadius: 4,
    height: 8,
    position: "absolute",
    right: 11,
    top: 11,
    width: 8,
  },
  round: {
    alignItems: "center",
    borderRadius: HIT / 2,
    height: HIT,
    justifyContent: "center",
    overflow: "hidden",
    width: HIT,
  },
});

interface IconButtonProps {
  /** A yellow dot, for something unread. */
  badge?: boolean;
  /** The icon's colour; white by default, dark on `sun`. */
  color?: string;
  haptic?: HapticKind | false;
  icon: LucideIcon;
  /** What a screen reader says. */
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  /** glass over photos, fill on a card, sun for the one action. */
  tone?: "fill" | "glass" | "sun";
}

/** A round 44 pt button with one icon. */
export function IconButton({
  badge = false,
  color,
  haptic = "light",
  icon: Icon,
  label,
  onPress,
  style,
  tone = "glass",
}: IconButtonProps) {
  const iconColor = color ?? (tone === "sun" ? ink.sunInk : ink.text);
  const content = (
    <>
      <Icon color={iconColor} size={19} strokeWidth={1.9} />
      {badge ? <View style={styles.badge} /> : null}
    </>
  );
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityRole="button"
      haptic={haptic}
      hitSlop={4}
      onPress={onPress}
      style={style}
    >
      {tone === "glass" ? (
        <Glass style={styles.round} tone="dark">
          {content}
        </Glass>
      ) : (
        <View
          style={[
            styles.round,
            { backgroundColor: tone === "sun" ? ink.sun : ink.fill },
          ]}
        >
          {content}
        </View>
      )}
    </PressableScale>
  );
}
