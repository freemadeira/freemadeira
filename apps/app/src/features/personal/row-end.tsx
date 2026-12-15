import ChevronRight from "lucide-react-native/icons/chevron-right";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    minWidth: 22,
    paddingHorizontal: 7,
  },
  dot: {
    backgroundColor: ink.sun,
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  end: { alignItems: "center", flexDirection: "row", gap: 8 },
});

/** What sits at the end of a menu row before its chevron: a count, a badge. */
export function RowEnd({ children }: { children?: ReactNode }) {
  return (
    <View style={styles.end}>
      {children}
      <ChevronRight color={ink.faint} size={18} />
    </View>
  );
}

/** A count in the sun: unread messages. */
export function CountBadge({ count, label }: { count: number; label: string }) {
  return (
    <View accessibilityLabel={label} style={styles.badge}>
      <Text style={{ color: ink.sunInk, fontSize: 12 }} tabular weight="bold">
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}

/** A small sun dot: something waiting for you. */
export function SunDot() {
  return <View style={styles.dot} />;
}
