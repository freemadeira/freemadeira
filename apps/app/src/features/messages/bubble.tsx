import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Text } from "@/components/text";
import type { ThreadEntry } from "@/features/messages/thread";
import { useLocale } from "@/hooks/use-locale";
import { clock, isToday, longDate } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { durations } from "@/theme/motion";
import { ink } from "@/theme/tokens";

const ROUND = 20;
/** The corners where bubbles of one run meet, and the tail of the last. */
const TIGHT = 6;

const styles = StyleSheet.create({
  bubble: {
    borderRadius: ROUND,
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  day: { alignItems: "center", paddingBottom: 6, paddingTop: 16 },
  row: { gap: 4 },
});

interface BubbleProps {
  entry: ThreadEntry;
  /** Starts a run from one sender: a little more room above. */
  first: boolean;
  /** Just sent from this screen: it fades in. */
  fresh: boolean;
  /** Ends a run: its time shows underneath. */
  last: boolean;
}

/** A message: the sun for mine on the right, a quiet fill for theirs on the left. */
export function Bubble({ entry, first, fresh, last }: BubbleProps) {
  const locale = useLocale();
  const mine = entry.fromMe;
  const corners = mine
    ? {
        borderBottomRightRadius: TIGHT,
        borderTopRightRadius: first ? ROUND : TIGHT,
      }
    : {
        borderBottomLeftRadius: TIGHT,
        borderTopLeftRadius: first ? ROUND : TIGHT,
      };
  return (
    <Animated.View
      entering={fresh ? FadeIn.duration(durations.base) : undefined}
      style={[
        styles.row,
        {
          alignItems: mine ? "flex-end" : "flex-start",
          marginTop: first ? 10 : 3,
        },
      ]}
    >
      <View
        style={[
          styles.bubble,
          { backgroundColor: mine ? ink.sun : ink.fillStrong },
          corners,
          entry.pending ? { opacity: 0.7 } : null,
        ]}
      >
        <Text style={{ color: mine ? ink.sunInk : ink.text }} variant="callout">
          {entry.text}
        </Text>
      </View>
      {last ? (
        <Text tabular tone="faint" variant="caption">
          {entry.pending
            ? m.msg_sending({}, { locale })
            : clock(entry.at, locale)}
        </Text>
      ) : null}
    </Animated.View>
  );
}

/** The day above its first message: "Today", or the date. */
export function DayLabel({ at }: { at: string }) {
  const locale = useLocale();
  return (
    <View style={styles.day}>
      <Text tone="faint" variant="capsSmall">
        {isToday(at) ? m.msg_today({}, { locale }) : longDate(at, locale)}
      </Text>
    </View>
  );
}
