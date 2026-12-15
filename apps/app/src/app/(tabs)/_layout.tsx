import { Tabs } from "expo-router/js-tabs";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import BookOpen from "lucide-react-native/icons/book-open";
import CircleUserRound from "lucide-react-native/icons/circle-user-round";
import House from "lucide-react-native/icons/house";
import Store from "lucide-react-native/icons/store";
import { withTiming } from "react-native-reanimated";

import { ChromeProvider, useChrome } from "@/components/chrome";
import { FloatingTabBar } from "@/components/floating-tab-bar";
import type { TabItem } from "@/components/floating-tab-bar";
import { BitcoinDay } from "@/features/home/bitcoin-day";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { durations } from "@/theme/motion";
import { ink } from "@/theme/tokens";

/** The four tabs; room for a fifth (Fun) in v3. */
const ICONS = {
  index: House,
  knowledge: BookOpen,
  personal: CircleUserRound,
  "town-square": Store,
} as const;

function AppTabBar({ emitter, navigateToTab, state }: BottomTabBarProps) {
  const locale = useLocale();
  const chrome = useChrome();
  const active = state.routes[state.index]?.name ?? "index";

  const labels: Record<keyof typeof ICONS, string> = {
    index: m.tab_home({}, { locale }),
    knowledge: m.tab_knowledge({}, { locale }),
    personal: m.tab_personal({}, { locale }),
    "town-square": m.tab_town_square({}, { locale }),
  };
  const items: TabItem[] = state.routes.flatMap((route) =>
    route.name in ICONS
      ? [
          {
            icon: ICONS[route.name as keyof typeof ICONS],
            key: route.name,
            label: labels[route.name as keyof typeof ICONS],
          },
        ]
      : []
  );

  // As the default tab bar does: a press on the active tab scrolls it to the
  // top (useScrollToTop listens), on another tab switches to it.
  const onSelect = (name: string) => {
    const route = state.routes.find((each) => each.name === name);
    if (!route) {
      return;
    }
    const event = emitter.emit({
      canPreventDefault: true,
      target: route.key,
      type: "tabPress",
    });
    if (name !== active && !event.defaultPrevented) {
      // A new tab starts with the bar in view.
      chrome?.tabBarHidden.set(withTiming(0, { duration: durations.base }));
      navigateToTab(route.key);
    }
  };

  return (
    <FloatingTabBar
      activeBackground={ink.sun}
      activeColor={ink.sunInk}
      activeKey={active}
      hidden={chrome?.tabBarHidden}
      inactiveColor={ink.muted}
      items={items}
      onSelect={onSelect}
      showLabels={false}
      tone="dark"
    />
  );
}

const renderTabBar = (props: BottomTabBarProps) => <AppTabBar {...props} />;

export default function TabsLayout() {
  return (
    <ChromeProvider>
      <Tabs
        screenOptions={{
          animation: "fade",
          headerShown: false,
          sceneStyle: { backgroundColor: ink.background },
        }}
        tabBar={renderTabBar}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="town-square" />
        <Tabs.Screen name="knowledge" />
        <Tabs.Screen name="personal" />
      </Tabs>
      <BitcoinDay />
    </ChromeProvider>
  );
}
