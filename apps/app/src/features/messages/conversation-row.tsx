import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { Avatar } from "@/components/avatar";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { Conversation } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { ago } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { ink } from "@/theme/tokens";

const BADGE = 22;

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderRadius: BADGE / 2,
    height: BADGE,
    justifyContent: "center",
    minWidth: BADGE,
    paddingHorizontal: 6,
  },
  line: { alignItems: "center", flexDirection: "row", gap: 8 },
  listing: { alignItems: "center", flexDirection: "row", gap: 6 },
  row: { alignItems: "center", flexDirection: "row", gap: 14 },
  text: { flex: 1, gap: 3 },
  thumb: {
    backgroundColor: ink.fill,
    borderRadius: 5,
    height: 16,
    overflow: "hidden",
    width: 16,
  },
});

interface ConversationRowProps {
  conversation: Conversation;
  onPress: () => void;
}

/** A conversation: who, about what, the last word and when, and what's unread. */
export function ConversationRow({
  conversation,
  onPress,
}: ConversationRowProps) {
  const locale = useLocale();
  const unread = conversation.unread > 0;
  const label = [
    conversation.peer.name,
    conversation.listing?.title,
    unread ? m.msg_unread({ count: conversation.unread }, { locale }) : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
    >
      <Card padding={14} style={styles.row}>
        <Avatar profile={conversation.peer} size={52} />
        <View style={styles.text}>
          <View style={styles.line}>
            <Text
              numberOfLines={1}
              style={{ flex: 1 }}
              variant="body"
              weight="semibold"
            >
              {conversation.peer.name}
            </Text>
            <Text
              tabular
              tone={unread ? "sun" : "faint"}
              variant="caption"
              weight={unread ? "semibold" : "regular"}
            >
              {ago(conversation.lastAt, locale)}
            </Text>
          </View>
          {conversation.listing ? (
            <View style={styles.listing}>
              {conversation.listing.photo === undefined ? null : (
                <View style={styles.thumb}>
                  <Image
                    contentFit="cover"
                    source={conversation.listing.photo}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              )}
              <Text
                numberOfLines={1}
                style={{ flex: 1 }}
                tone="muted"
                variant="capsSmall"
              >
                {conversation.listing.title}
              </Text>
            </View>
          ) : null}
          <View style={styles.line}>
            <Text
              numberOfLines={1}
              style={{ flex: 1 }}
              tone={unread ? "default" : "muted"}
              variant="callout"
              weight={unread ? "medium" : "regular"}
            >
              {conversation.lastMessage}
            </Text>
            {unread ? (
              <View style={styles.badge}>
                <Text
                  style={{ color: ink.sunInk, fontSize: 12, lineHeight: 15 }}
                  tabular
                  weight="bold"
                >
                  {conversation.unread}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Card>
    </PressableScale>
  );
}
