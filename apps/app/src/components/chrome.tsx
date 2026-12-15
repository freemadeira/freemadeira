import { createContext, use, useMemo } from "react";
import type { ReactNode } from "react";
import { useSharedValue } from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

interface Chrome {
  /** 0 shown, 1 tucked below the screen: the floating tab bar, driven by scrolling. */
  tabBarHidden: SharedValue<number>;
}

const ChromeContext = createContext<Chrome | null>(null);

/** Shares the tab bar's state between the tab screens and the bar itself. */
export function ChromeProvider({ children }: { children: ReactNode }) {
  const tabBarHidden = useSharedValue(0);
  const value = useMemo(() => ({ tabBarHidden }), [tabBarHidden]);
  return <ChromeContext value={value}>{children}</ChromeContext>;
}

/** The tab bar's state, or null outside the tabs. */
export const useChrome = () => use(ChromeContext);
