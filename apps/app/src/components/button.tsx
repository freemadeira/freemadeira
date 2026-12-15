import type { LucideIcon } from "lucide-react-native";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import type { HapticKind } from "@/lib/haptics";
import { ink } from "@/theme/tokens";

const VARIANTS = {
  danger: { background: ink.dangerSoft, color: ink.danger },
  ghost: { background: "transparent", color: ink.text },
  primary: { background: ink.sun, color: ink.sunInk },
  secondary: { background: ink.fillStrong, color: ink.text },
} as const;

const SIZES = {
  lg: { arrow: 44, font: 17, height: 60, icon: 20, pad: 24 },
  md: { arrow: 36, font: 16, height: 52, icon: 18, pad: 20 },
  sm: { arrow: 28, font: 14, height: 40, icon: 16, pad: 16 },
} as const;

const styles = StyleSheet.create({
  arrow: {
    alignItems: "center",
    backgroundColor: ink.sunInk,
    justifyContent: "center",
  },
  button: {
    alignItems: "center",
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
  },
  disabled: { opacity: 0.4 },
  withArrow: { justifyContent: "space-between" },
});

interface ButtonProps {
  /** A dark circle with an arrow at the end: the screen's one way forward. */
  arrow?: boolean;
  disabled?: boolean;
  haptic?: HapticKind | false;
  icon?: LucideIcon;
  label: string;
  loading?: boolean;
  onPress: () => void;
  size?: keyof typeof SIZES;
  style?: StyleProp<ViewStyle>;
  variant?: keyof typeof VARIANTS;
}

/**
 * A pill button. Primary is the yellow of the logo's sun, for the one thing
 * to do next; secondary and ghost for the rest; danger before something
 * that can't be undone.
 */
export function Button({
  arrow = false,
  disabled = false,
  haptic = "light",
  icon: Icon,
  label,
  loading = false,
  onPress,
  size = "md",
  style,
  variant = "primary",
}: ButtonProps) {
  const { background, color } = VARIANTS[variant];
  const metrics = SIZES[size];
  const inactive = disabled || loading;
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: inactive }}
      disabled={inactive}
      haptic={haptic}
      onPress={onPress}
      style={[
        styles.button,
        arrow ? styles.withArrow : null,
        {
          backgroundColor: background,
          height: metrics.height,
          paddingLeft: metrics.pad,
          paddingRight: arrow
            ? (metrics.height - metrics.arrow) / 2
            : metrics.pad,
        },
        disabled ? styles.disabled : null,
        style,
      ]}
    >
      {Icon && !loading ? (
        <Icon color={color} size={metrics.icon} strokeWidth={2} />
      ) : null}
      {loading ? (
        <ActivityIndicator color={color} size="small" />
      ) : (
        <Text
          numberOfLines={1}
          style={{ color, fontSize: metrics.font }}
          weight="semibold"
        >
          {label}
        </Text>
      )}
      {arrow ? (
        <View
          style={[
            styles.arrow,
            {
              borderRadius: metrics.arrow / 2,
              height: metrics.arrow,
              width: metrics.arrow,
            },
          ]}
        >
          <ArrowRight color={ink.sun} size={metrics.icon} strokeWidth={2.2} />
        </View>
      ) : null}
    </PressableScale>
  );
}
