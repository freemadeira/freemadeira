import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack, ThemeProvider } from "expo-router";
import type { NativeStackNavigationOptions } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { setBackgroundColorAsync } from "expo-system-ui";
import { useEffect } from "react";
import { Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { ConfettiHost, ToastHost } from "@/components/feedback-hosts";
import { AnimatedSplash } from "@/components/splash/animated-splash";
import { queryClient } from "@/data/queries";
import {
  hideNativeSplash,
  holdNativeSplash,
} from "@/features/splash/native-splash";
import { markSplashGone, useSplashGone } from "@/features/splash/splash-gone";
import { fontFamilies } from "@/theme/fonts";
import { navigationThemes } from "@/theme/navigation";
import { ink } from "@/theme/tokens";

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

/**
 * Quick looks open as sheets: transparent modals the Sheet component
 * animates itself. Contained on iOS, so toasts and confetti stay on top.
 */
const sheet: NativeStackNavigationOptions = {
  animation: "none",
  contentStyle: { backgroundColor: "transparent" },
  presentation:
    Platform.OS === "ios" ? "containedTransparentModal" : "transparentModal",
};

/** Screens that rise from the bottom: full-screen tasks you finish or leave. */
const rise: NativeStackNavigationOptions = {
  animation: "slide_from_bottom",
  gestureDirection: "vertical",
};

const SHEETS = [
  "donate",
  "event/[id]",
  "info",
  "listing-fee",
  "place/[id]",
  "resource/[id]",
  "sign-in/index",
  "talk/[id]",
] as const;

const RISING = ["disclaimer", "listing/new", "map"] as const;

const styles = StyleSheet.create({
  root: { backgroundColor: ink.background, flex: 1 },
});

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFamilies);
  const fontsReady = loaded || error !== null;

  // The root view shows behind screens during transitions and the keyboard.
  useEffect(() => {
    setBackgroundColorAsync(ink.background);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navigationThemes.dark}>
          {/* The splash draws without the fonts; the screens wait for them. */}
          {fontsReady ? (
            <Stack
              screenOptions={{
                animation: "ios_from_right",
                contentStyle: { backgroundColor: ink.background },
                headerShown: false,
              }}
            >
              <Stack.Screen name="(tabs)" />
              {SHEETS.map((name) => (
                <Stack.Screen key={name} name={name} options={sheet} />
              ))}
              {RISING.map((name) => (
                <Stack.Screen key={name} name={name} options={rise} />
              ))}
            </Stack>
          ) : null}
          <ToastHost />
          <ConfettiHost />
          <StatusBar style="light" />
          <SplashGate ready={fontsReady} />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
