import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, ZoomIn } from "react-native-reanimated";

import { Text } from "@/components/text";
import { useBundle } from "@/data/queries";
import { useSplashGone } from "@/features/splash/splash-gone";
import { useLocale } from "@/hooks/use-locale";
import { dayKey, todayKey } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useDev } from "@/stores/dev";
import { celebrate, useFeedback } from "@/stores/feedback";
import { useSettings } from "@/stores/settings";

/** Puts the day's name away. */
const handleSkip = () => useFeedback.setState({ bitcoinDay: null });

/** How long the day's name stays up before it goes by itself. */
const SHOW_MS = 3200;

const styles = StyleSheet.create({
  card: { alignItems: "center", gap: 10, paddingHorizontal: 32 },
  name: {
    fontSize: 46,
    letterSpacing: -1.6,
    lineHeight: 50,
    textAlign: "center",
  },
  overlay: {
    alignItems: "center",
    backgroundColor: "rgba(10, 8, 6, 0.82)",
    justifyContent: "center",
  },
});

/**
 * On the first open of a special Bitcoin day (Pizza Day, the whitepaper's
 * birthday…): the day's name and a burst of confetti, once that day,
 * skippable, and off if turned off in Personal.
 */
export function BitcoinDay() {
  const locale = useLocale();
  const splashGone = useSplashGone();
  const { settings } = useBundle();
  const enabled = useSettings((state) => state.bitcoinDays);
  const last = useSettings((state) => state.lastBitcoinDay);
  const forced = useDev((state) => state.forceBitcoinDay);
  const showing = useFeedback((state) => state.bitcoinDay);

  const today = todayKey();
  const day =
    settings.bitcoinDays.find((each) => each.date === today) ??
    (forced ? (settings.bitcoinDays[1] ?? settings.bitcoinDays[0]) : undefined);
  const due = enabled && splashGone && day !== undefined && last !== dayKey();

  useEffect(() => {
    if (!due || !day) {
      return;
    }
    useSettings.setState({ lastBitcoinDay: dayKey() });
    useFeedback.setState({ bitcoinDay: day.name });
    celebrate("big");
  }, [day, due]);

  useEffect(() => {
    if (!showing) {
      return;
    }
    const timer = setTimeout(
      () => useFeedback.setState({ bitcoinDay: null }),
      SHOW_MS
    );
    return () => clearTimeout(timer);
  }, [showing]);

  if (!showing) {
    return null;
  }
  return (
    <Animated.View
      entering={FadeIn.duration(260)}
      exiting={FadeOut.duration(320)}
      style={[StyleSheet.absoluteFill, styles.overlay]}
    >
      <Pressable
        accessibilityLabel={m.bitcoin_day_skip({}, { locale })}
        onPress={handleSkip}
        style={[StyleSheet.absoluteFill, styles.overlay]}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(14).delay(80)}
          style={styles.card}
        >
          <Text tone="sun" variant="caps">
            {m.bitcoin_day_eyebrow({}, { locale })}
          </Text>
          <Text style={styles.name} weight="bold">
            {showing}
          </Text>
          <Text style={{ textAlign: "center" }} tone="muted" variant="callout">
            {m.bitcoin_day_body({}, { locale })}
          </Text>
        </Animated.View>
        <View style={{ bottom: 64, position: "absolute" }}>
          <Text tone="faint" variant="caps">
            {m.bitcoin_day_skip({}, { locale })}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
