import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import { ink } from "@/theme/tokens";

const TONES = {
  danger: {
    background: ink.dangerSoft,
    border: "rgba(255, 138, 122, 0.45)",
    color: ink.danger,
  },
  default: { background: "transparent", border: ink.line, color: ink.text },
  muted: { background: ink.fill, border: "transparent", color: ink.muted },
  success: {
    background: ink.successSoft,
    border: "rgba(122, 217, 161, 0.45)",
    color: ink.success,
  },
  sun: { background: ink.sunSoft, border: ink.sunLine, color: ink.sun },
} as const;

export type TagTone = keyof typeof TONES;

const styles = StyleSheet.create({
  tag: {
    alignSelf: "flex-start",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
});

/** A small spaced-caps label on a card: a category, "Staff pick", a language. */
export function Tag({
  label,
  tone = "default",
}: {
  label: string;
  tone?: TagTone;
}) {
  const { background, border, color } = TONES[tone];
  return (
    <View
      style={[styles.tag, { backgroundColor: background, borderColor: border }]}
    >
      <Text style={{ color }} variant="capsSmall">
        {label}
      </Text>
    </View>
  );
}
