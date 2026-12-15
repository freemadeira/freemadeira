import CalendarPlus from "lucide-react-native/icons/calendar-plus";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { AppEvent } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { eventDate } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { ink } from "@/theme/tokens";

/** An event card's width; the carousel snaps to it. */
export const EVENT_CARD_WIDTH = 236;

const styles = StyleSheet.create({
  add: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 6,
    paddingVertical: 4,
  },
  card: { flexGrow: 1, gap: 18 },
  head: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
});

interface EventCardProps {
  event: AppEvent;
  onAdd: () => void;
  onPress: () => void;
}

/** An upcoming event: kind and date in caps, title, time and place, "Add to calendar". */
export function EventCard({ event, onAdd, onPress }: EventCardProps) {
  const locale = useLocale();
  const date = eventDate(event.start, locale);
  return (
    <PressableScale
      accessibilityLabel={`${event.title}, ${date.weekday} ${date.day} ${date.month}, ${date.time}`}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
      style={{ width: EVENT_CARD_WIDTH }}
    >
      <Card style={styles.card}>
        <View style={styles.head}>
          <Text
            numberOfLines={1}
            style={{ flexShrink: 1 }}
            tone="sun"
            variant="caps"
          >
            {event.kindLabel}
          </Text>
          <Text tone="muted" variant="caps">
            {date.weekday} {date.day} {date.month}
          </Text>
        </View>
        <View style={{ flexGrow: 1, gap: 4 }}>
          <Text numberOfLines={2} variant="headline" weight="semibold">
            {event.title}
          </Text>
          <Text numberOfLines={1} tone="muted" variant="caption">
            {date.time} · {event.location.name}
          </Text>
        </View>
        <PressableScale
          accessibilityRole="button"
          hitSlop={8}
          onPress={onAdd}
          style={styles.add}
        >
          <CalendarPlus color={ink.text} size={16} strokeWidth={1.9} />
          <Text variant="caption" weight="medium">
            {m.home_add_calendar({}, { locale })}
          </Text>
        </PressableScale>
      </Card>
    </PressableScale>
  );
}
