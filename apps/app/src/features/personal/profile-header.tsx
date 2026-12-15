import type { Locale } from "@freemadeira/i18n";
import { setStringAsync } from "expo-clipboard";
import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Copy from "lucide-react-native/icons/copy";
import { StyleSheet, View } from "react-native";

import { Avatar } from "@/components/avatar";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Skeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import { useMe } from "@/data/queries";
import { useCountUp } from "@/hooks/use-count-up";
import { formatNumber, middleEllipsis } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import type { Account } from "@/stores/session";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { gap: 18 },
  divider: { backgroundColor: ink.hairline, height: StyleSheet.hairlineWidth },
  identity: { alignItems: "center", flexDirection: "row", gap: 14 },
  npub: { alignItems: "center", flexDirection: "row", gap: 8 },
  number: { alignItems: "baseline", flexDirection: "row", gap: 6 },
  points: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 999,
    flexDirection: "row",
    gap: 4,
    height: 36,
    paddingLeft: 14,
    paddingRight: 8,
  },
  text: { flex: 1, gap: 4 },
  xp: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

/** Who's signed in: their picture, name and npub, and their XP counting up. */
export function ProfileHeader({
  account,
  locale,
}: {
  account: Account;
  locale: Locale;
}) {
  const router = useRouter();
  const { data: me } = useMe();
  const xp = useCountUp(me?.xp ?? 0, 250);
  const { profile } = account;

  const handleCopy = () => {
    setStringAsync(profile.npub)
      .then(() => showToast(m.me_npub_copied({}, { locale }), "success"))
      .catch(() => showToast(m.common_error_title({}, { locale }), "error"));
  };
  const handlePoints = () => router.push("/points");

  return (
    <Card style={styles.card}>
      <View style={styles.identity}>
        <Avatar profile={profile} size={64} />
        <View style={styles.text}>
          <Text numberOfLines={1} variant="headline" weight="semibold">
            {profile.name}
          </Text>
          <PressableScale
            accessibilityLabel={m.me_copy_npub({}, { locale })}
            accessibilityRole="button"
            haptic="selection"
            hitSlop={8}
            onPress={handleCopy}
            style={styles.npub}
          >
            <Text tabular tone="muted" variant="caption">
              {middleEllipsis(profile.npub, 10, 6)}
            </Text>
            <Copy color={ink.muted} size={14} strokeWidth={2} />
          </PressableScale>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.xp}>
        <View style={{ gap: 4 }}>
          <Text tone="muted" variant="caps">
            {m.me_xp_total({}, { locale })}
          </Text>
          {me ? (
            <View style={styles.number}>
              <Text tabular tone="sun" variant="display" weight="bold">
                {formatNumber(xp, locale)}
              </Text>
              <Text tone="muted" variant="headline" weight="semibold">
                XP
              </Text>
            </View>
          ) : (
            <Skeleton height={44} style={{ marginTop: 2 }} width={110} />
          )}
        </View>
        <PressableScale
          accessibilityRole="button"
          onPress={handlePoints}
          style={styles.points}
        >
          <Text variant="caps">{m.me_points({}, { locale })}</Text>
          <ChevronRight color={ink.text} size={16} />
        </PressableScale>
      </View>
    </Card>
  );
}
