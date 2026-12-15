import FingerprintPattern from "lucide-react-native/icons/fingerprint-pattern";
import { Pressable, StyleSheet } from "react-native";
import type { AccessibilityActionEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Text } from "@/components/text";
import { haptics } from "@/lib/haptics";
import { ink, radius } from "@/theme/tokens";

/** How long to hold: long enough to be deliberate, short enough not to annoy. */
const HOLD_MS = 900;

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderColor: ink.hairline,
    borderRadius: radius.input,
    borderWidth: 1,
    gap: 6,
    justifyContent: "center",
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingVertical: 26,
  },
  fill: {
    backgroundColor: ink.sunSoft,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    transformOrigin: "left",
  },
});

const ACTIONS = [{ label: "activate", name: "activate" }] as const;

interface HoldToRevealProps {
  hint: string;
  label: string;
  onReveal: () => void;
}

/**
 * Stands in for the biometric check until the real signer lands: hold, and
 * the sun fills the box; let go early and it drains. Screen readers reveal
 * with a double tap.
 */
export function HoldToReveal({ hint, label, onReveal }: HoldToRevealProps) {
  const progress = useSharedValue(0);

  const handlePressIn = () => {
    haptics.light();
    progress.set(
      withTiming(
        1,
        { duration: HOLD_MS, easing: Easing.inOut(Easing.quad) },
        (finished) => {
          if (finished) {
            scheduleOnRN(onReveal);
          }
        }
      )
    );
  };
  const handlePressOut = () => {
    if (progress.get() < 1) {
      progress.set(withTiming(0, { duration: 220 }));
    }
  };
  const handleAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === "activate") {
      onReveal();
    }
  };

  const fill = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.get() }],
  }));

  return (
    <Pressable
      accessibilityActions={ACTIONS}
      accessibilityHint={hint}
      accessibilityLabel={label}
      accessibilityRole="button"
      onAccessibilityAction={handleAction}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.box}
    >
      <Animated.View pointerEvents="none" style={[styles.fill, fill]} />
      <FingerprintPattern color={ink.sun} size={28} strokeWidth={1.7} />
      <Text weight="semibold">{label}</Text>
      <Text tone="muted" variant="caption">
        {hint}
      </Text>
    </Pressable>
  );
}
