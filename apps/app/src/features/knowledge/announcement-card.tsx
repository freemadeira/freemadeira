import ArrowRight from "lucide-react-native/icons/arrow-right";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { Announcement } from "@/data/types";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { flex: 1, gap: 8 },
  first: { borderColor: ink.sunLine, borderWidth: 1 },
  link: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  text: { flex: 1 },
});

interface AnnouncementCardProps {
  announcement: Announcement;
  /** The first one wears the sun's outline. */
  first: boolean;
  onLink: (url: string) => void;
  width: number;
}

/** A pinned announcement from freehub, with its link if it has one. */
export function AnnouncementCard({
  announcement,
  first,
  onLink,
  width,
}: AnnouncementCardProps) {
  const { link } = announcement;
  const handleLink = () => {
    if (link) {
      onLink(link.url);
    }
  };
  return (
    <View style={{ width }}>
      <Card style={[styles.card, first ? styles.first : null]}>
        <Text variant="headline" weight="semibold">
          {announcement.title}
        </Text>
        <Text style={styles.text} tone="soft" variant="callout">
          {announcement.text}
        </Text>
        {link ? (
          <PressableScale
            accessibilityRole="link"
            haptic="selection"
            hitSlop={10}
            onPress={handleLink}
            style={styles.link}
          >
            <Text tone="sun" variant="caps">
              {link.label}
            </Text>
            <ArrowRight color={ink.sun} size={14} strokeWidth={2.2} />
          </PressableScale>
        ) : null}
      </Card>
    </View>
  );
}
