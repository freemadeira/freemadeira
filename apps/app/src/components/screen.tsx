import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useScrollToTop } from "expo-router";
import Bell from "lucide-react-native/icons/bell";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import Info from "lucide-react-native/icons/info";
import { useRef } from "react";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Backdrop } from "@/components/backdrop";
import type { BackdropName } from "@/components/backdrop";
import { IconButton } from "@/components/icon-button";
import { Text } from "@/components/text";
import { useUnreadNotifications } from "@/data/queries";
import { useLocale } from "@/hooks/use-locale";
import { useScrollChrome } from "@/hooks/use-scroll-chrome";
import { m } from "@/paraglide/messages.js";
import { HIT, ink, PAD } from "@/theme/tokens";

/** The top bar's height under the status bar. */
const BAR = 56;
/** Room the floating tab bar takes at the bottom. */
export const TAB_BAR_SPACE = 120;

const styles = StyleSheet.create({
  actions: { alignItems: "center", flexDirection: "row", gap: 8 },
  bar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    left: 0,
    paddingHorizontal: PAD,
    position: "absolute",
    right: 0,
    top: 0,
  },
  barFill: {
    backgroundColor: "rgba(15, 13, 11, 0.92)",
    borderBottomColor: ink.hairline,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  compactTitle: {
    alignItems: "center",
    left: HIT + PAD + 12,
    position: "absolute",
    right: HIT * 2 + PAD + 20,
  },
  footer: { bottom: 0, left: 0, position: "absolute", right: 0 },
  largeTitle: { fontSize: 34, letterSpacing: -1, lineHeight: 40 },
});

/** The bell (with a dot for unread) and the fact of the day, on every tab. */
export function TopActions() {
  const router = useRouter();
  const locale = useLocale();
  const unread = useUnreadNotifications();
  return (
    <View style={styles.actions}>
      <IconButton
        badge={unread > 0}
        icon={Bell}
        label={m.chrome_notifications({}, { locale })}
        onPress={() => router.push("/notifications")}
      />
      <IconButton
        icon={Info}
        label={m.chrome_fact({}, { locale })}
        onPress={() => router.push("/info")}
      />
    </View>
  );
}

interface TabScreenProps {
  backdrop: BackdropName;
  children: ReactNode;
  /** Space between the screen's blocks. */
  gap?: number;
  title: string;
}

/**
 * A tab's root: its light behind, a large title that hands over to a
 * compact bar as you scroll, the bell and the fact of the day on the right.
 * Scrolling down tucks the tab bar away; tapping the active tab scrolls back
 * to the top.
 */
export function TabScreen({
  backdrop,
  children,
  gap = 28,
  title,
}: TabScreenProps) {
  const insets = useSafeAreaInsets();
  const { onScroll, scrollY } = useScrollChrome();
  const ref = useRef<Animated.ScrollView>(null);
  useScrollToTop(ref);

  const barStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [24, 64], [0, 1], "clamp"),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, 36], [1, 0], "clamp"),
    transform: [
      { scale: interpolate(scrollY.get(), [-120, 0], [1.08, 1], "clamp") },
    ],
  }));

  return (
    <View style={{ backgroundColor: ink.background, flex: 1 }}>
      <Backdrop name={backdrop} />
      <Animated.ScrollView
        contentContainerStyle={{
          gap,
          paddingBottom: insets.bottom + TAB_BAR_SPACE,
          paddingTop: insets.top + (BAR - HIT) / 2,
        }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        ref={ref}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            {
              justifyContent: "center",
              minHeight: HIT,
              paddingHorizontal: PAD,
              paddingRight: HIT * 2 + PAD + 16,
              transformOrigin: "left",
            },
            titleStyle,
          ]}
        >
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={styles.largeTitle}
            weight="bold"
          >
            {title}
          </Text>
        </Animated.View>
        {children}
      </Animated.ScrollView>

      <View
        pointerEvents="box-none"
        style={[
          styles.bar,
          { height: insets.top + BAR, paddingTop: insets.top },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.barFill, barStyle]}
        />
        <Animated.View
          style={[styles.compactTitle, { top: insets.top + 16 }, barStyle]}
        >
          <Text numberOfLines={1} style={{ fontSize: 17 }} weight="semibold">
            {title}
          </Text>
        </Animated.View>
        <View />
        <TopActions />
      </View>
    </View>
  );
}

interface StackScreenProps {
  /** Buttons on the right of the top bar. */
  actions?: ReactNode;
  backdrop?: BackdropName;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** A spaced-caps line above the large title. */
  eyebrow?: string;
  /** Stays at the bottom over a fade: the screen's main action. */
  footer?: ReactNode;
  /** Space between the screen's blocks. */
  gap?: number;
  /** Fixed content instead of a scroll view, for chats and the like. */
  scroll?: boolean;
  title: string;
}

/**
 * A pushed screen: back on the left, actions on the right, a large title
 * that hands over to the bar as you scroll, and an optional sticky footer.
 */
export function StackScreen({
  actions,
  backdrop = "screen",
  children,
  contentStyle,
  eyebrow,
  footer,
  gap = 24,
  scroll = true,
  title,
}: StackScreenProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const locale = useLocale();
  const { onScroll, scrollY } = useScrollChrome();

  const barStyle = useAnimatedStyle(() =>
    scroll
      ? { opacity: interpolate(scrollY.get(), [24, 64], [0, 1], "clamp") }
      : { opacity: 1 }
  );
  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, 36], [1, 0], "clamp"),
  }));
  const back = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const top = insets.top + BAR + 4;
  const header = (
    <Animated.View style={[{ gap: 6, paddingHorizontal: PAD }, titleStyle]}>
      {eyebrow ? (
        <Text tone="sun" variant="caps">
          {eyebrow}
        </Text>
      ) : null}
      <Text accessibilityRole="header" style={styles.largeTitle} weight="bold">
        {title}
      </Text>
    </Animated.View>
  );

  return (
    <View style={{ backgroundColor: ink.background, flex: 1 }}>
      <Backdrop name={backdrop} />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {scroll ? (
          <Animated.ScrollView
            contentContainerStyle={[
              {
                gap,
                paddingBottom: insets.bottom + (footer ? 120 : 40),
                paddingTop: top,
              },
              contentStyle,
            ]}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            onScroll={onScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            {header}
            {children}
          </Animated.ScrollView>
        ) : (
          <View
            style={[{ flex: 1, paddingTop: insets.top + BAR }, contentStyle]}
          >
            {children}
          </View>
        )}
        {footer ? (
          <View pointerEvents="box-none" style={styles.footer}>
            <LinearGradient
              colors={["rgba(15, 13, 11, 0)", "rgba(15, 13, 11, 0.94)"]}
              locations={[0, 0.4]}
              pointerEvents="box-none"
              style={{
                gap: 10,
                paddingBottom: insets.bottom + 14,
                paddingHorizontal: PAD,
                paddingTop: 36,
              }}
            >
              {footer}
            </LinearGradient>
          </View>
        ) : null}
      </KeyboardAvoidingView>

      <View
        pointerEvents="box-none"
        style={[
          styles.bar,
          { height: insets.top + BAR, paddingTop: insets.top },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.barFill, barStyle]}
        />
        <Animated.View
          style={[styles.compactTitle, { top: insets.top + 16 }, barStyle]}
        >
          <Text numberOfLines={1} style={{ fontSize: 17 }} weight="semibold">
            {title}
          </Text>
        </Animated.View>
        <IconButton
          haptic="selection"
          icon={ChevronLeft}
          label={m.common_back({}, { locale })}
          onPress={back}
        />
        <View style={styles.actions}>{actions}</View>
      </View>
    </View>
  );
}
