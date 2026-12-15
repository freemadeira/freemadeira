import { useFonts } from "expo-font";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { setBackgroundColorAsync } from "expo-system-ui";
import { useEffect } from "react";

import { AnimatedSplash } from "@/components/splash/animated-splash";
import {
  hideNativeSplash,
  holdNativeSplash,
} from "@/features/splash/native-splash";
import { markSplashGone, useSplashGone } from "@/features/splash/splash-gone";
import { useTheme } from "@/hooks/use-theme";
import { fontFamilies } from "@/theme/fonts";
import { navigationThemes } from "@/theme/navigation";

// Before the first render: the native splash stays up until the animated one
// has drawn its first frame on the same night colour.
holdNativeSplash();

/** The launch splash, over everything until the app is ready, then gone for good. */
function SplashGate({ ready }: { ready: boolean }) {
  const gone = useSplashGone();
  if (gone) {
    return null;
  }
  return (
    <AnimatedSplash
      onGone={markSplashGone}
      onReady={hideNativeSplash}
      ready={ready}
    />
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFamilies);
  const { colors, scheme } = useTheme();
  const fontsReady = loaded || error !== null;

  // The root view shows behind screens during transitions and the keyboard.
  useEffect(() => {
    setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  return (
    <ThemeProvider value={navigationThemes[scheme]}>
      {/* The splash draws without the fonts; the screens wait for them. */}
      {fontsReady ? <Stack screenOptions={{ headerShown: false }} /> : null}
      <StatusBar style="auto" />
      <SplashGate ready={fontsReady} />
    </ThemeProvider>
  );
}
