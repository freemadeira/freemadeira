import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import type { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

/** Liquid glass: iOS 26 and later. */
const liquidGlass = Platform.OS === "ios" && isLiquidGlassAvailable();

const BLUR_INTENSITY = 60;

const styles = StyleSheet.create({
  blur: { overflow: "hidden" },
  dark: {
    backgroundColor: "rgba(28, 24, 21, 0.86)",
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: StyleSheet.hairlineWidth,
  },
  light: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderColor: "rgba(9, 5, 6, 0.06)",
    borderWidth: StyleSheet.hairlineWidth,
  },
});

interface GlassProps {
  children?: ReactNode;
  /** The surface where there is no glass or blur; defaults to a tint of `tone`. */
  fallback?: string;
  /** Whether the glass reacts to touch, on liquid glass. */
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  /** What sits behind it: light glass over light content, dark over dark. */
  tone: "dark" | "light";
}

/**
 * A floating surface: liquid glass on iOS 26, a system blur on older iOS,
 * and a near-opaque tinted surface elsewhere, where blur costs more than it
 * gives.
 */
export function Glass({
  children,
  fallback,
  interactive = false,
  style,
  tone,
}: GlassProps) {
  if (liquidGlass) {
    return (
      <GlassView
        colorScheme={tone}
        glassEffectStyle="regular"
        isInteractive={interactive}
        style={style}
      >
        {children}
      </GlassView>
    );
  }
  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={BLUR_INTENSITY}
        style={[styles.blur, style]}
        tint={
          tone === "dark"
            ? "systemThickMaterialDark"
            : "systemThickMaterialLight"
        }
      >
        {children}
      </BlurView>
    );
  }
  return (
    <View
      style={[
        styles[tone],
        fallback ? { backgroundColor: fallback } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}
