import type { Locale } from "@freemadeira/i18n";
import { Image } from "expo-image";
import Presentation from "lucide-react-native/icons/presentation";
import { StyleSheet, View } from "react-native";

import { Highlight } from "@/components/highlight";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import type { Talk } from "@/data/types";
import { languageTag } from "@/features/knowledge/labels";
import { monthYear } from "@/lib/format";
import { ink, radius } from "@/theme/tokens";

export const TALK_WIDTH = 248;

const styles = StyleSheet.create({
  card: { flex: 1, gap: 12 },
  cover: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: radius.tile,
    height: 136,
    justifyContent: "center",
    overflow: "hidden",
  },
  meta: { alignItems: "center", flexDirection: "row", gap: 8 },
  text: { gap: 8, paddingBottom: 8, paddingHorizontal: 8 },
  title: { fontSize: 17, letterSpacing: -0.2, lineHeight: 22 },
});

interface TalkCardProps {
  locale: Locale;
  onPress: () => void;
  talk: Talk;
  /** Words searched for, picked out in the title. */
  terms: readonly string[];
}

/** A meetup talk in the archive: its photo, language, month and title. */
export function TalkCard({ locale, onPress, talk, terms }: TalkCardProps) {
  return (
    <PressableScale
      accessibilityLabel={talk.title}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
      style={{ width: TALK_WIDTH }}
    >
      <Card padding={8} style={styles.card}>
        <View style={styles.cover}>
          {talk.cover === undefined ? (
            <Presentation color={ink.muted} size={28} strokeWidth={1.6} />
          ) : (
            <Image
              contentFit="cover"
              source={talk.cover}
              style={StyleSheet.absoluteFill}
              transition={200}
            />
          )}
        </View>
        <View style={styles.text}>
          <View style={styles.meta}>
            <Tag label={languageTag(talk.language, locale)} />
            <Text tabular tone="muted" variant="caption">
              {monthYear(talk.date, locale)}
            </Text>
          </View>
          <Highlight
            numberOfLines={2}
            style={styles.title}
            terms={terms}
            weight="semibold"
          >
            {talk.title}
          </Highlight>
          {talk.speaker ? (
            <Text numberOfLines={1} tone="muted" variant="caption">
              {talk.speaker}
            </Text>
          ) : null}
        </View>
      </Card>
    </PressableScale>
  );
}
