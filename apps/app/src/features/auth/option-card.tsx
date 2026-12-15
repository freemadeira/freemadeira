import type { LucideIcon } from "lucide-react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { ink, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderColor: ink.hairline,
    borderRadius: radius.tile,
    borderWidth: 1,
    flexDirection: "row",
    gap: 14,
    padding: 14,
  },
  icon: {
    alignItems: "center",
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  primary: { backgroundColor: ink.sunSoft, borderColor: ink.sunLine },
  text: { flex: 1, gap: 2 },
});

interface OptionCardProps {
  body: string;
  icon: LucideIcon;
  onPress: () => void;
  /** The way most people should take: in the sun. */
  primary?: boolean;
  title: string;
}

/** One way to sign in: an icon, what it is, and a chevron. */
export function OptionCard({
  body,
  icon: Icon,
  onPress,
  primary = false,
  title,
}: OptionCardProps) {
  return (
    <PressableScale
      accessibilityHint={body}
      accessibilityLabel={title}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
    >
      <View style={[styles.card, primary ? styles.primary : null]}>
        <View
          style={[
            styles.icon,
            { backgroundColor: primary ? ink.sun : ink.fillStrong },
          ]}
        >
          <Icon
            color={primary ? ink.sunInk : ink.text}
            size={20}
            strokeWidth={1.9}
          />
        </View>
        <View style={styles.text}>
          <Text weight="semibold">{title}</Text>
          <Text tone="muted" variant="caption">
            {body}
          </Text>
        </View>
        <ChevronRight color={primary ? ink.sun : ink.faint} size={18} />
      </View>
    </PressableScale>
  );
}
