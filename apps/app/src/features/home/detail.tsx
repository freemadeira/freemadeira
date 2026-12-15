import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  detail: { alignItems: "flex-start", flexDirection: "row", gap: 14 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 12,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  text: { flex: 1, gap: 4, paddingTop: 1 },
});

interface DetailProps {
  children: ReactNode;
  icon: LucideIcon;
  label: string;
}

/** A fact on a card: a sun-yellow icon, a small caps label, the value. */
export function Detail({ children, icon: Icon, label }: DetailProps) {
  return (
    <View style={styles.detail}>
      <View style={styles.icon}>
        <Icon color={ink.sun} size={17} strokeWidth={1.9} />
      </View>
      <View style={styles.text}>
        <Text tone="muted" variant="capsSmall">
          {label}
        </Text>
        {children}
      </View>
    </View>
  );
}
