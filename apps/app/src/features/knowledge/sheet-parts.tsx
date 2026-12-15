import Check from "lucide-react-native/icons/check";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { ink, PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  body: { gap: 20, paddingHorizontal: PAD, paddingTop: 18 },
  check: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    marginTop: 1,
    width: 22,
  },
  item: { alignItems: "flex-start", flexDirection: "row", gap: 12 },
  list: { gap: 14 },
  tags: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});

/** A sheet's content under its title, inset and spaced. */
export function SheetBody({ children }: { children: ReactNode }) {
  return <View style={styles.body}>{children}</View>;
}

/** Tags and short facts in a row that wraps. */
export function TagRow({ children }: { children: ReactNode }) {
  return <View style={styles.tags}>{children}</View>;
}

/** A labelled checklist on a card: what a talk teaches. */
export function Checklist({
  items,
  label,
}: {
  items: readonly string[];
  label: string;
}) {
  return (
    <Card style={styles.list}>
      <Text tone="muted" variant="caps">
        {label}
      </Text>
      {items.map((item) => (
        <View key={item} style={styles.item}>
          <View style={styles.check}>
            <Check color={ink.sun} size={13} strokeWidth={2.6} />
          </View>
          <Text style={{ flex: 1 }} variant="callout">
            {item}
          </Text>
        </View>
      ))}
    </Card>
  );
}
