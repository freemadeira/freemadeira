import { usePreventRemove, useRouter } from "expo-router";
import X from "lucide-react-native/icons/x";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { IconButton } from "@/components/icon-button";
import { Text } from "@/components/text";
import { useLocale } from "@/hooks/use-locale";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { springs } from "@/theme/motion";
import { ink, PAD, radius } from "@/theme/tokens";

/** Opening: a soft spring, no overshoot to speak of. */
const OPEN = { dampingRatio: 0.92, duration: 420 } as const;
const CLOSE_MS = 240;
/** Dragged this far, or flicked this fast, a sheet lets go. */
const DISMISS = { distance: 120, velocity: 900 } as const;

const styles = StyleSheet.create({
  grabber: {
    alignSelf: "center",
    backgroundColor: "rgba(255, 255, 255, 0.28)",
    borderRadius: 3,
    height: 5,
    width: 38,
  },
  grabberWrap: {
    left: 0,
    paddingVertical: 10,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 2,
  },
  sheet: {
    backgroundColor: ink.solid,
    borderColor: ink.hairline,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: 0,
    left: 0,
    overflow: "hidden",
    position: "absolute",
    right: 0,
  },
  title: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    paddingHorizontal: PAD,
    paddingTop: 30,
  },
});

interface SheetApi {
  /** Slides the sheet away, then runs `then`: to open something after it. */
  close: (then?: () => void) => void;
}

const SheetContext = createContext<SheetApi>({ close: () => null });

/** The sheet around this content: `close()` it, or close it and go on. */
export const useSheet = () => use(SheetContext);

interface SheetProps {
  children: ReactNode;
  /** Stays at the bottom while the content scrolls: the sheet's main action. */
  footer?: ReactNode;
}

/**
 * A bottom sheet, as a route presented as a transparent modal. It rises on a
 * spring over a dimmed backdrop; drag it down (from the top of its content)
 * or tap the backdrop to let it go. Going back by any means — gesture, the
 * Android back button, `router.back()` — slides it away first.
 */
export function Sheet({ children, footer }: SheetProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const calm = useReducedMotion();
  const locale = useLocale();

  const shown = useSharedValue(0);
  const drag = useSharedValue(0);
  const sheetHeight = useSharedValue(height);
  const atTop = useSharedValue(true);
  const closing = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const after = useRef<(() => void) | null>(null);

  useEffect(() => {
    shown.set(calm ? withTiming(1, { duration: 200 }) : withSpring(1, OPEN));
  }, [calm, shown]);

  // Going back by any means slides the sheet away first, then goes.
  usePreventRemove(!leaving, ({ repeat }) => {
    if (closing.current) {
      return;
    }
    closing.current = true;
    const leave = () => {
      setLeaving(true);
      repeat();
      after.current?.();
    };
    shown.set(
      withTiming(
        0,
        { duration: CLOSE_MS, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            scheduleOnRN(leave);
          }
        }
      )
    );
  });

  const close = useCallback(
    (then?: () => void) => {
      after.current = then ?? null;
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/");
      }
    },
    [router]
  );

  const api = useMemo(() => ({ close }), [close]);

  const letGo = () => {
    haptics.light();
    close();
  };

  const pan = usePanGesture({
    activeOffsetY: 8,
    enabled: atTop,
    failOffsetX: [-24, 24],
    onDeactivate: (event) => {
      if (
        event.translationY > DISMISS.distance ||
        event.velocityY > DISMISS.velocity
      ) {
        scheduleOnRN(letGo);
      } else {
        drag.set(withSpring(0, springs.default));
      }
    },
    onUpdate: (event) => {
      drag.set(Math.max(event.translationY, 0));
    },
  });

  const onScroll = useAnimatedScrollHandler((event) => {
    atTop.set(event.contentOffset.y <= 0);
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (1 - shown.get()) * sheetHeight.get() + drag.get() },
    ],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity:
      shown.get() *
      interpolate(drag.get(), [0, sheetHeight.get()], [1, 0], "clamp"),
  }));

  return (
    <SheetContext value={api}>
      <KeyboardAvoidingView behavior="padding" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: ink.scrim },
            backdropStyle,
          ]}
        >
          <Pressable
            accessibilityLabel={m.common_close({}, { locale })}
            onPress={() => close()}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <GestureDetector gesture={pan}>
          <Animated.View
            accessibilityViewIsModal
            onLayout={(event) =>
              sheetHeight.set(event.nativeEvent.layout.height)
            }
            style={[
              styles.sheet,
              { maxHeight: height - insets.top - 12 },
              sheetStyle,
            ]}
          >
            <View pointerEvents="none" style={styles.grabberWrap}>
              <View style={styles.grabber} />
            </View>
            <Animated.ScrollView
              bounces={false}
              contentContainerStyle={{
                paddingBottom: footer ? 12 : insets.bottom + 28,
              }}
              keyboardShouldPersistTaps="handled"
              onScroll={onScroll}
              overScrollMode="never"
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              style={{ flexGrow: 0 }}
            >
              {children}
            </Animated.ScrollView>
            {footer ? (
              <View
                style={{
                  borderTopColor: ink.hairline,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  gap: 10,
                  paddingBottom: insets.bottom + 14,
                  paddingHorizontal: PAD,
                  paddingTop: 14,
                }}
              >
                {footer}
              </View>
            ) : null}
          </Animated.View>
        </GestureDetector>
      </KeyboardAvoidingView>
    </SheetContext>
  );
}

interface SheetTitleProps {
  /** A spaced-caps line above the title. */
  eyebrow?: string;
  /** A close button on the right; on by default. */
  closable?: boolean;
  title: string;
}

/** A sheet's heading, with a close button. */
export function SheetTitle({
  closable = true,
  eyebrow,
  title,
}: SheetTitleProps) {
  const { close } = useSheet();
  const locale = useLocale();
  return (
    <View style={styles.title}>
      <View style={{ flex: 1, gap: 6 }}>
        {eyebrow ? (
          <Text tone="sun" variant="caps">
            {eyebrow}
          </Text>
        ) : null}
        <Text
          accessibilityRole="header"
          style={{ fontSize: 26, letterSpacing: -0.7, lineHeight: 31 }}
          weight="semibold"
        >
          {title}
        </Text>
      </View>
      {closable ? (
        <IconButton
          icon={X}
          label={m.common_close({}, { locale })}
          onPress={() => close()}
          tone="fill"
        />
      ) : null}
    </View>
  );
}
