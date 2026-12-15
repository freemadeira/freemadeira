import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { Glass } from "@/components/glass";
import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { PAD, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, overflow: "hidden" },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 24,
  },
  section: { gap: 14 },
});

interface SectionHeaderProps {
  action?: { label: string; onPress: () => void };
  label: string;
  /** Inset by the screen margin, for sections whose content runs edge to edge. */
  padded?: boolean;
}

/** A section's spaced-caps label, with "See all" or similar on the right. */
export function SectionHeader({
  action,
  label,
  padded = false,
}: SectionHeaderProps) {
  const handleAction = () => action?.onPress();
  return (
    <View style={[styles.header, padded ? { paddingHorizontal: PAD } : null]}>
      <Text accessibilityRole="header" tone="muted" variant="caps">
        {label}
      </Text>
      {action ? (
        <PressableScale haptic="selection" hitSlop={10} onPress={handleAction}>
          <Text variant="caps">{action.label}</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

interface SectionProps {
  action?: SectionHeaderProps["action"];
  children: ReactNode;
  label: string;
  style?: StyleProp<ViewStyle>;
}

/** A labelled block of a screen, inset by the screen margin. */
export function Section({ action, children, label, style }: SectionProps) {
  return (
    <View style={[styles.section, { paddingHorizontal: PAD }, style]}>
      <SectionHeader action={action} label={label} />
      {children}
    </View>
  );
}

interface CardProps {
  children?: ReactNode;
  padding?: number;
  style?: StyleProp<ViewStyle>;
}

/** A glass card: the surface everything sits on. */
export function Card({ children, padding = 18, style }: CardProps) {
  return (
    <Glass style={[styles.card, { padding }, style]} tone="dark">
      {children}
    </Glass>
  );
}
