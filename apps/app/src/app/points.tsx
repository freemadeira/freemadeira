import { useRouter } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import Camera from "lucide-react-native/icons/camera";
import Dices from "lucide-react-native/icons/dices";
import Footprints from "lucide-react-native/icons/footprints";
import Star from "lucide-react-native/icons/star";
import Store from "lucide-react-native/icons/store";
import TagIcon from "lucide-react-native/icons/tag";
import Trophy from "lucide-react-native/icons/trophy";
import UserPlus from "lucide-react-native/icons/user-plus";
import Users from "lucide-react-native/icons/users";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { ListGroup, ListRow } from "@/components/list-row";
import { StackScreen } from "@/components/screen";
import { Card, Section } from "@/components/section";
import { Skeleton } from "@/components/skeleton";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useBundle, useMe } from "@/data/queries";
import type { XpAction } from "@/data/types";
import { useCountUp } from "@/hooks/use-count-up";
import { useLocale } from "@/hooks/use-locale";
import { ago, formatNumber } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

/** Ways to earn, in the order the spec lists them. */
const WAYS: readonly XpAction[] = [
  "review",
  "reviewPhoto",
  "listing",
  "suggestion",
  "invite",
  "meetup",
  "walk",
];

const ICONS: Record<XpAction, LucideIcon> = {
  invite: UserPlus,
  listing: TagIcon,
  meetup: Users,
  review: Star,
  reviewPhoto: Camera,
  suggestion: Store,
  walk: Footprints,
};

const styles = StyleSheet.create({
  fun: { alignItems: "center", flexDirection: "row", gap: 14 },
  funIcon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  number: { alignItems: "baseline", flexDirection: "row", gap: 8 },
  padded: { paddingHorizontal: PAD },
  total: { borderColor: ink.sunLine, borderWidth: 1, gap: 8 },
});

/** XP: the total, how it was earned, ways to earn more, and what's coming. */
export default function PointsScreen() {
  const locale = useLocale();
  const router = useRouter();
  const signedIn = useSignedIn();
  const { data: me } = useMe();
  const { settings } = useBundle();
  const xp = useCountUp(me?.xp ?? 0, 300);

  const way = (action: XpAction) => {
    switch (action) {
      case "invite": {
        return m.me_invite({}, { locale });
      }
      case "listing": {
        return m.me_points_listing({}, { locale });
      }
      case "meetup": {
        return m.me_points_meetup({}, { locale });
      }
      case "review": {
        return m.me_points_review({}, { locale });
      }
      case "reviewPhoto": {
        return m.me_points_review_photo({}, { locale });
      }
      case "suggestion": {
        return m.me_points_suggestion({}, { locale });
      }
      default: {
        return m.me_points_walk({}, { locale });
      }
    }
  };
  const handleSignIn = () => router.push("/sign-in");

  if (!signedIn) {
    return (
      <StackScreen title={m.me_points({}, { locale })}>
        <View style={styles.padded}>
          <EmptyState
            action={{
              label: m.sign_in_title({}, { locale }),
              onPress: handleSignIn,
            }}
            body={m.me_points_signed_out_body({}, { locale })}
            icon={Trophy}
            title={m.me_points_signed_out_title({}, { locale })}
          />
        </View>
      </StackScreen>
    );
  }

  return (
    <StackScreen title={m.me_points({}, { locale })}>
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        <Card padding={20} style={styles.total}>
          <Text tone="muted" variant="caps">
            {m.me_points_total({}, { locale })}
          </Text>
          {me ? (
            <View style={styles.number}>
              <Text
                style={{ fontSize: 56, letterSpacing: -2, lineHeight: 60 }}
                tabular
                tone="sun"
                weight="bold"
              >
                {formatNumber(xp, locale)}
              </Text>
              <Text tone="muted" variant="headline" weight="semibold">
                XP
              </Text>
            </View>
          ) : (
            <Skeleton height={60} width={140} />
          )}
          <Text tone="soft" variant="callout">
            {m.me_points_body({}, { locale })}
          </Text>
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(1)}>
        <Section label={m.me_points_earn({}, { locale })}>
          <ListGroup>
            {WAYS.map((action) => (
              <ListRow
                end={
                  <Tag
                    label={m.common_xp_earned(
                      { points: settings.xp[action] },
                      { locale }
                    )}
                    tone="sun"
                  />
                }
                icon={ICONS[action]}
                key={action}
                label={way(action)}
              />
            ))}
          </ListGroup>
        </Section>
      </Animated.View>

      <Animated.View entering={enterAt(2)}>
        <Section label={m.me_points_history({}, { locale })}>
          {me === undefined ? <Skeleton height={180} radius={26} /> : null}
          {me && me.history.length === 0 ? (
            <Card>
              <Text tone="muted" variant="callout">
                {m.me_points_history_empty({}, { locale })}
              </Text>
            </Card>
          ) : null}
          {me && me.history.length > 0 ? (
            <ListGroup>
              {me.history.map((entry) => (
                <ListRow
                  end={
                    <Text
                      tabular
                      tone="sun"
                      variant="callout"
                      weight="semibold"
                    >
                      {m.common_xp_earned({ points: entry.points }, { locale })}
                    </Text>
                  }
                  icon={ICONS[entry.action]}
                  key={entry.id}
                  label={entry.label}
                  sublabel={ago(entry.at, locale)}
                />
              ))}
            </ListGroup>
          ) : null}
        </Section>
      </Animated.View>

      <Animated.View entering={enterAt(3)} style={styles.padded}>
        <Card style={styles.fun}>
          <View style={styles.funIcon}>
            <Dices color={ink.sun} size={20} strokeWidth={1.9} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text weight="semibold">
              {m.me_points_fun_title({}, { locale })}
            </Text>
            <Text tone="muted" variant="caption">
              {m.me_points_fun_body({}, { locale })}
            </Text>
          </View>
        </Card>
      </Animated.View>
    </StackScreen>
  );
}
