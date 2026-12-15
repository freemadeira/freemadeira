import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import BellOff from "lucide-react-native/icons/bell-off";
import BellRing from "lucide-react-native/icons/bell-ring";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import KeyRound from "lucide-react-native/icons/key-round";
import MapPin from "lucide-react-native/icons/map-pin";
import Megaphone from "lucide-react-native/icons/megaphone";
import MessageCircle from "lucide-react-native/icons/message-circle";
import Sparkles from "lucide-react-native/icons/sparkles";
import Star from "lucide-react-native/icons/star";
import Store from "lucide-react-native/icons/store";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PressableScale } from "@/components/pressable-scale";
import { StackScreen } from "@/components/screen";
import { Card, Section } from "@/components/section";
import { Skeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import { useNotifications } from "@/data/queries";
import type { AppNotification, NotificationKind } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { ago, isToday } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSignedIn } from "@/stores/session";
import { useSettings } from "@/stores/settings";
import { enterAt } from "@/theme/enter";
import { springs } from "@/theme/motion";
import { ink, PAD, radius } from "@/theme/tokens";

const ICONS: Record<NotificationKind, LucideIcon> = {
  announcement: Megaphone,
  event: CalendarDays,
  featured: Star,
  keys: KeyRound,
  listing: Store,
  merchants: MapPin,
  message: MessageCircle,
  xp: Sparkles,
};

const styles = StyleSheet.create({
  ask: { gap: 12 },
  askActions: { flexDirection: "row", gap: 10 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 14,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  row: { alignItems: "flex-start", flexDirection: "row", gap: 14 },
  unread: {
    backgroundColor: ink.sun,
    borderRadius: 4,
    height: 8,
    marginTop: 6,
    width: 8,
  },
});

const transition = LinearTransition.springify()
  .dampingRatio(springs.default.dampingRatio)
  .duration(springs.default.duration);

function NotificationRow({
  item,
  onPress,
  read,
}: {
  item: AppNotification;
  onPress: () => void;
  read: boolean;
}) {
  const locale = useLocale();
  const Icon = ICONS[item.kind];
  return (
    <PressableScale
      accessibilityRole={item.href ? "button" : "text"}
      disabled={!item.href}
      onPress={onPress}
      scaleTo={0.98}
    >
      <Card padding={14} style={styles.row}>
        <View
          style={[styles.icon, read ? null : { backgroundColor: ink.sunSoft }]}
        >
          <Icon color={read ? ink.text : ink.sun} size={18} strokeWidth={1.9} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={[styles.row, { gap: 8 }]}>
            <Text numberOfLines={1} style={{ flex: 1 }} weight="semibold">
              {item.title}
            </Text>
            <Text tabular tone="faint" variant="caption">
              {ago(item.at, locale)}
            </Text>
          </View>
          <Text tone={read ? "muted" : "soft"} variant="callout">
            {item.body}
          </Text>
        </View>
        {read ? null : <View style={styles.unread} />}
      </Card>
    </PressableScale>
  );
}

function SoftAsk() {
  const locale = useLocale();
  const set = useSettings((state) => state.set);
  const handleYes = () => {
    set({ notifications: true, notificationsAsked: true });
    showToast(m.notifications_on({}, { locale }), "success");
  };
  const handleNo = () => set({ notificationsAsked: true });
  return (
    <Animated.View
      exiting={FadeOut.duration(180)}
      style={{ paddingHorizontal: PAD }}
    >
      <Card style={styles.ask}>
        <View style={[styles.row, { alignItems: "center" }]}>
          <View style={[styles.icon, { backgroundColor: ink.sunSoft }]}>
            <BellRing color={ink.sun} size={18} strokeWidth={1.9} />
          </View>
          <Text style={{ flex: 1 }} variant="headline" weight="semibold">
            {m.notifications_ask_title({}, { locale })}
          </Text>
        </View>
        <Text tone="soft" variant="callout">
          {m.notifications_ask_body({}, { locale })}
        </Text>
        <View style={styles.askActions}>
          <Button
            label={m.notifications_ask_yes({}, { locale })}
            onPress={handleYes}
            size="sm"
            style={{ flex: 1 }}
          />
          <Button
            haptic="selection"
            label={m.notifications_ask_no({}, { locale })}
            onPress={handleNo}
            size="sm"
            style={{ flex: 1 }}
            variant="secondary"
          />
        </View>
      </Card>
    </Animated.View>
  );
}

/**
 * What's new: merchants, events and announcements for everyone; messages,
 * listings and XP for the signed in. Today first, then earlier.
 */
export default function Notifications() {
  const router = useRouter();
  const locale = useLocale();
  const signedIn = useSignedIn();
  const asked = useSettings((state) => state.notificationsAsked);
  const { data, error, isPending, refetch } = useNotifications();
  const [opened, setOpened] = useState<readonly string[]>([]);

  const items = data ?? [];
  const today = items.filter((item) => isToday(item.at));
  const earlier = items.filter((item) => !isToday(item.at));

  const handleOpen = (item: AppNotification) => () => {
    setOpened((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]));
    if (item.href) {
      router.push(item.href as Href);
    }
  };
  const handleSignIn = () => router.push("/sign-in");
  const handleRetry = () => {
    refetch().catch(() => null);
  };

  const group = (
    label: string,
    list: readonly AppNotification[],
    at: number
  ) =>
    list.length > 0 ? (
      <Animated.View entering={enterAt(at)} layout={transition}>
        <Section label={label} style={{ gap: 10 }}>
          {list.map((item) => (
            <NotificationRow
              item={item}
              key={item.id}
              onPress={handleOpen(item)}
              read={item.read || opened.includes(item.id)}
            />
          ))}
        </Section>
      </Animated.View>
    ) : null;

  const body = () => {
    if (isPending) {
      return (
        <View style={{ gap: 10, paddingHorizontal: PAD }}>
          <Skeleton height={84} radius={radius.card} />
          <Skeleton height={84} radius={radius.card} />
          <Skeleton height={84} radius={radius.card} />
        </View>
      );
    }
    if (error) {
      return (
        <View style={{ paddingHorizontal: PAD }}>
          <EmptyState
            action={{
              label: m.common_retry({}, { locale }),
              onPress: handleRetry,
            }}
            body={m.common_error_body({}, { locale })}
            icon={BellOff}
            title={m.common_error_title({}, { locale })}
          />
        </View>
      );
    }
    if (items.length === 0) {
      return (
        <View style={{ paddingHorizontal: PAD }}>
          <EmptyState
            body={m.notifications_empty_body({}, { locale })}
            icon={BellOff}
            title={m.notifications_empty_title({}, { locale })}
          />
        </View>
      );
    }
    return (
      <>
        {group(m.notifications_today({}, { locale }), today, 2)}
        {group(m.notifications_earlier({}, { locale }), earlier, 3)}
      </>
    );
  };

  return (
    <StackScreen title={m.chrome_notifications({}, { locale })}>
      {asked ? null : <SoftAsk />}
      {signedIn ? null : (
        <Animated.View entering={enterAt(1)} style={{ paddingHorizontal: PAD }}>
          <PressableScale
            accessibilityRole="button"
            onPress={handleSignIn}
            scaleTo={0.98}
          >
            <Card padding={16} style={[styles.row, { alignItems: "center" }]}>
              <View style={styles.icon}>
                <KeyRound color={ink.sun} size={18} strokeWidth={1.9} />
              </View>
              <Text style={{ flex: 1 }} tone="soft" variant="callout">
                {m.notifications_sign_in({}, { locale })}
              </Text>
            </Card>
          </PressableScale>
        </Animated.View>
      )}
      {body()}
    </StackScreen>
  );
}
