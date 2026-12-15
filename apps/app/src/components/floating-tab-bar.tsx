import type { LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Glass } from "@/components/glass";
import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { springs } from "@/theme/motion";

const BAR = { gap: 12, height: 64, inset: 6, maxWidth: 380, side: 20 } as const;
const ICON = { size: 22, stroke: 1.9 } as const;
/** How far the icon dips when its tab is picked, before springing back. */
const NUDGE = 0.84;

const styles = StyleSheet.create({
  bar: {
    borderRadius: BAR.height / 2,
    flexDirection: "row",
    height: BAR.height,
    padding: BAR.inset,
  },
  item: {
    alignItems: "center",
    flex: 1,
    gap: 2,
    justifyContent: "center",
  },
  label: { fontSize: 11, letterSpacing: 0.1 },
  pill: {
    borderRadius: (BAR.height - BAR.inset * 2) / 2,
    bottom: BAR.inset,
    left: BAR.inset,
    position: "absolute",
    top: BAR.inset,
  },
  wrap: {
    alignSelf: "center",
    left: BAR.side,
    maxWidth: BAR.maxWidth,
    position: "absolute",
    right: BAR.side,
  },
});

export interface TabItem {
  icon: LucideIcon;
  key: string;
  label: string;
}

interface TabButtonProps {
  active: boolean;
  activeColor: string;
  inactiveColor: string;
  item: TabItem;
  onSelect: (key: string) => void;
  showLabel: boolean;
}

function TabButton({
  active,
  activeColor,
  inactiveColor,
  item,
  onSelect,
  showLabel,
}: TabButtonProps) {
  const nudge = useSharedValue(1);
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nudge.get() }],
  }));
  const color = active ? activeColor : inactiveColor;
  const Icon = item.icon;
  return (
    <PressableScale
      accessibilityLabel={item.label}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      haptic="selection"
      onPress={() => {
        nudge.set(
          withSequence(
            withTiming(NUDGE, { duration: 90 }),
            withSpring(1, springs.pill)
          )
        );
        onSelect(item.key);
      }}
      scaleTo={1}
      style={styles.item}
    >
      <Animated.View style={iconStyle}>
        <Icon color={color} size={ICON.size} strokeWidth={ICON.stroke} />
      </Animated.View>
      {showLabel ? (
        <Text
          style={[styles.label, { color }]}
          weight={active ? "semibold" : "medium"}
        >
          {item.label}
        </Text>
      ) : null}
    </PressableScale>
  );
}

interface FloatingTabBarProps {
  activeKey: string;
  /** The sliding pill behind the active tab. */
  activeBackground: string;
  /** The active tab's icon and label. */
  activeColor: string;
  /** 0 shown, 1 tucked away below the screen; driven by scrolling. */
  hidden?: SharedValue<number>;
  inactiveColor: string;
  items: readonly TabItem[];
  onSelect: (key: string) => void;
  showLabels?: boolean;
  tone: "dark" | "light";
}

/**
 * The floating pill of tabs: glass over the content, a pill that slides to
 * the tab you pick, a nudge of its icon and a selection haptic. It tucks
 * away while you scroll down and comes back when you scroll up.
 */
export function FloatingTabBar({
  activeBackground,
  activeColor,
  activeKey,
  hidden,
  inactiveColor,
  items,
  onSelect,
  showLabels = true,
  tone,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    items.findIndex((item) => item.key === activeKey),
    0
  );
  const itemWidth = width > 0 ? (width - BAR.inset * 2) / items.length : 0;
  const bottom = insets.bottom + BAR.gap;

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(index * itemWidth, springs.pill) }],
    width: itemWidth,
  }));
  const wrapStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (hidden?.get() ?? 0) * (BAR.height + bottom + BAR.gap) },
    ],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  return (
    <Animated.View style={[styles.wrap, { bottom }, wrapStyle]}>
      <Glass interactive style={styles.bar} tone={tone}>
        <View onLayout={onLayout} style={StyleSheet.absoluteFill} />
        {itemWidth > 0 ? (
          <Animated.View
            style={[
              styles.pill,
              { backgroundColor: activeBackground },
              pillStyle,
            ]}
          />
        ) : null}
        {items.map((item) => (
          <TabButton
            active={item.key === activeKey}
            activeColor={activeColor}
            inactiveColor={inactiveColor}
            item={item}
            key={item.key}
            onSelect={onSelect}
            showLabel={showLabels}
          />
        ))}
      </Glass>
    </Animated.View>
  );
}
