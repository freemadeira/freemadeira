import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";
import Info from "lucide-react-native/icons/info";
import { useEffect, useMemo } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeOutUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Glass } from "@/components/glass";
import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { seededRandom } from "@/lib/seeded-random";
import { useFeedback } from "@/stores/feedback";
import type { CelebrationSize, Toast } from "@/stores/feedback";
import { palette } from "@/theme/colors";
import { ink } from "@/theme/tokens";

const TOAST_MS = 2600;

const styles = StyleSheet.create({
  toast: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 999,
    flexDirection: "row",
    gap: 10,
    maxWidth: 420,
    minHeight: 48,
    overflow: "hidden",
    paddingLeft: 10,
    paddingRight: 18,
    paddingVertical: 8,
  },
  toastIcon: {
    alignItems: "center",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    minWidth: 32,
    paddingHorizontal: 8,
  },
  wrap: { left: 16, position: "absolute", right: 16 },
});

function ToastPill({ toast }: { toast: Toast }) {
  const clearToast = useFeedback((state) => state.clearToast);
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.set(withSpring(1, { dampingRatio: 0.8, duration: 420 }));
    const timer = setTimeout(() => clearToast(toast.id), TOAST_MS);
    return () => clearTimeout(timer);
  }, [clearToast, shown, toast.id]);
  const animated = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [
      { translateY: (1 - shown.get()) * -24 },
      { scale: 0.92 + shown.get() * 0.08 },
    ],
  }));
  const tint = {
    error: { background: ink.dangerSoft, color: ink.danger, icon: CircleAlert },
    info: { background: ink.fill, color: ink.text, icon: Info },
    success: {
      background: ink.successSoft,
      color: ink.success,
      icon: CircleCheck,
    },
    xp: { background: ink.sun, color: ink.sunInk, icon: null },
  }[toast.kind];
  const Icon = tint.icon;
  return (
    <Animated.View exiting={FadeOutUp.duration(200)} style={animated}>
      <PressableScale haptic={false} onPress={() => clearToast(toast.id)}>
        <Glass style={styles.toast} tone="dark">
          <View
            style={[styles.toastIcon, { backgroundColor: tint.background }]}
          >
            {Icon ? (
              <Icon color={tint.color} size={18} strokeWidth={2} />
            ) : (
              <Text
                style={{ color: tint.color, fontSize: 13 }}
                tabular
                weight="bold"
              >
                +{toast.points} XP
              </Text>
            )}
          </View>
          <Text
            numberOfLines={2}
            style={{ flexShrink: 1 }}
            variant="callout"
            weight="medium"
          >
            {toast.text}
          </Text>
        </Glass>
      </PressableScale>
    </Animated.View>
  );
}

/** The one toast, dropping in from the top over everything. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toast = useFeedback((state) => state.toast);
  return (
    <View
      accessibilityLiveRegion="polite"
      pointerEvents="box-none"
      style={[styles.wrap, { top: insets.top + 8 }]}
    >
      {toast ? <ToastPill key={toast.id} toast={toast} /> : null}
    </View>
  );
}

const CONFETTI = {
  big: { count: 90, speed: [520, 1100] },
  small: { count: 36, speed: [300, 620] },
} as const;
const CONFETTI_MS = 2600;
const FADE_FROM = CONFETTI_MS / 1000 - 0.7;
const GRAVITY = 1400;
const COLORS = [
  ink.sun,
  palette.primary[200],
  palette.white,
  palette.tangerine,
  palette.bridal[300],
] as const;

interface Piece {
  color: string;
  height: number;
  spin: number;
  vx: number;
  vy: number;
  width: number;
}

const makePieces = (size: CelebrationSize, seed: number): Piece[] => {
  const draw = seededRandom(seed);
  const { count, speed } = CONFETTI[size];
  return Array.from({ length: count }, (_, index) => {
    // Upwards, fanned out: from straight up to 70° either side.
    const angle = -Math.PI / 2 + (draw() - 0.5) * Math.PI * 0.8;
    const velocity = speed[0] + draw() * (speed[1] - speed[0]);
    return {
      color: COLORS[index % COLORS.length] ?? ink.sun,
      height: 6 + draw() * 8,
      spin: (draw() - 0.5) * 1440,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      width: 5 + draw() * 5,
    };
  });
};

function ConfettiPiece({
  origin,
  piece,
  time,
}: {
  origin: { x: number; y: number };
  piece: Piece;
  time: SharedValue<number>;
}) {
  const animated = useAnimatedStyle(() => {
    const t = time.get();
    return {
      // Seconds: fades out over the last 0.7.
      opacity: t > FADE_FROM ? Math.max(0, 1 - (t - FADE_FROM) / 0.7) : 1,
      transform: [
        { translateX: origin.x + piece.vx * t * 0.9 },
        { translateY: origin.y + piece.vy * t + GRAVITY * t * t },
        { rotate: `${piece.spin * t}deg` },
        { rotateX: `${piece.spin * t * 0.6}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          backgroundColor: piece.color,
          borderRadius: 1.5,
          height: piece.height,
          left: -piece.width / 2,
          position: "absolute",
          top: -piece.height / 2,
          width: piece.width,
        },
        animated,
      ]}
    />
  );
}

/** Confetti bursting from low in the screen, for real moments only. Off under Reduce Motion. */
export function ConfettiHost() {
  const calm = useReducedMotion();
  const celebration = useFeedback((state) => state.celebration);
  const { height, width } = useWindowDimensions();
  const time = useSharedValue(0);
  const pieces = useMemo(
    () => (celebration ? makePieces(celebration.size, celebration.id) : []),
    [celebration]
  );
  useEffect(() => {
    if (!celebration || calm) {
      return;
    }
    time.set(0);
    time.set(
      withTiming(CONFETTI_MS / 1000, {
        duration: CONFETTI_MS,
        easing: Easing.linear,
      })
    );
    const timer = setTimeout(
      () => useFeedback.setState({ celebration: null }),
      CONFETTI_MS
    );
    return () => clearTimeout(timer);
  }, [calm, celebration, time]);

  if (!celebration || calm) {
    return null;
  }
  const origin = {
    x: width / 2,
    y: celebration.size === "big" ? height * 0.62 : height * 0.45,
  };
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((piece, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- pieces are made once per burst
        <ConfettiPiece key={index} origin={origin} piece={piece} time={time} />
      ))}
    </View>
  );
}
