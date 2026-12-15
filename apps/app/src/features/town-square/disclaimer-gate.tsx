import { useRouter } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import Flag from "lucide-react-native/icons/flag";
import HandCoins from "lucide-react-native/icons/hand-coins";
import MapPin from "lucide-react-native/icons/map-pin";
import Users from "lucide-react-native/icons/users";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Button } from "@/components/button";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { DISCLAIMER } from "@/features/town-square/disclaimer-copy";
import type { DisclaimerPointIcon } from "@/features/town-square/disclaimer-copy";
import { useLocale } from "@/hooks/use-locale";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { useSettings } from "@/stores/settings";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

export const POINT_ICONS: Record<DisclaimerPointIcon, LucideIcon> = {
  funds: HandCoins,
  meet: MapPin,
  neighbours: Users,
  report: Flag,
};

const styles = StyleSheet.create({
  actions: { gap: 6, marginTop: 6 },
  card: { gap: 18 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  point: { flexDirection: "row", gap: 14 },
  pointText: { flex: 1, gap: 2 },
});

/** Accepts the disclaimer, with the haptic of a finished step. */
export const acceptDisclaimer = () => {
  haptics.success();
  useSettings.getState().set({ disclaimerAccepted: true });
};

/** The disclaimer's four points, each with its icon. */
export function DisclaimerPoints() {
  const locale = useLocale();
  return DISCLAIMER[locale].points.map((point) => {
    const Icon = POINT_ICONS[point.icon];
    return (
      <View key={point.icon} style={styles.point}>
        <View style={styles.icon}>
          <Icon color={ink.sun} size={18} strokeWidth={1.9} />
        </View>
        <View style={styles.pointText}>
          <Text variant="callout" weight="semibold">
            {point.title}
          </Text>
          <Text tone="muted" variant="caption">
            {point.body}
          </Text>
        </View>
      </View>
    );
  });
}

/**
 * What Town Square shows on the first visit: the rules in four lines, then
 * the listings once they're accepted.
 */
export function DisclaimerGate() {
  const locale = useLocale();
  const router = useRouter();
  const copy = DISCLAIMER[locale];
  return (
    <Animated.View entering={enterAt(0)} style={{ paddingHorizontal: PAD }}>
      <Card padding={22} style={styles.card}>
        <View style={{ gap: 8 }}>
          <Text tone="sun" variant="caps">
            {m.ts_gate_eyebrow({}, { locale })}
          </Text>
          <Text variant="headline" weight="semibold">
            {copy.title}
          </Text>
          <Text tone="soft" variant="callout">
            {copy.intro}
          </Text>
        </View>
        <DisclaimerPoints />
        <View style={styles.actions}>
          <Button
            arrow
            haptic={false}
            label={m.ts_gate_accept({}, { locale })}
            onPress={acceptDisclaimer}
          />
          <Button
            haptic="selection"
            label={m.ts_gate_read({}, { locale })}
            onPress={() => router.push("/disclaimer")}
            size="sm"
            variant="ghost"
          />
        </View>
      </Card>
    </Animated.View>
  );
}
