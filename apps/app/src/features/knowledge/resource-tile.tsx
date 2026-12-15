import type { Locale } from "@freemadeira/i18n";
import Clock from "lucide-react-native/icons/clock";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import Presentation from "lucide-react-native/icons/presentation";
import { StyleSheet, View } from "react-native";

import { Highlight } from "@/components/highlight";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import type { Resource } from "@/data/types";
import { languageTag, levelLabel } from "@/features/knowledge/labels";
import { duration } from "@/lib/format";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { flex: 1, gap: 14, minHeight: 196 },
  dot: {
    backgroundColor: ink.faint,
    borderRadius: 1.5,
    height: 3,
    width: 3,
  },
  footer: { alignItems: "center", flexDirection: "row", gap: 6 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  text: { flex: 1, gap: 6 },
  top: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

interface ResourceTileProps {
  locale: Locale;
  onPress: () => void;
  resource: Resource;
  /** Words searched for, picked out in the title and the description. */
  terms: readonly string[];
  width: number;
}

/** A course or a presentation in the library: language, title, level, duration. */
export function ResourceTile({
  locale,
  onPress,
  resource,
  terms,
  width,
}: ResourceTileProps) {
  const Icon = resource.type === "course" ? GraduationCap : Presentation;
  return (
    <PressableScale
      accessibilityLabel={resource.title}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
      style={{ width }}
    >
      <Card padding={16} style={styles.card}>
        <View style={styles.top}>
          <View style={styles.icon}>
            <Icon color={ink.sun} size={18} strokeWidth={1.9} />
          </View>
          <Tag label={languageTag(resource.language, locale)} />
        </View>
        <View style={styles.text}>
          <Highlight
            numberOfLines={3}
            terms={terms}
            variant="body"
            weight="semibold"
          >
            {resource.title}
          </Highlight>
          <Highlight
            numberOfLines={2}
            terms={terms}
            tone="muted"
            variant="caption"
          >
            {resource.description}
          </Highlight>
        </View>
        <View style={styles.footer}>
          <Text tone="soft" variant="capsSmall">
            {levelLabel(resource.level, locale)}
          </Text>
          <View style={styles.dot} />
          <Clock color={ink.muted} size={12} strokeWidth={2} />
          <Text tabular tone="muted" variant="caption">
            {duration(resource.durationMinutes)}
          </Text>
        </View>
      </Card>
    </PressableScale>
  );
}
