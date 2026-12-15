import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import { StyleSheet, View } from "react-native";

import { initials } from "@/components/avatar";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { Homegrown } from "@/data/types";
import { openWeb } from "@/lib/open-link";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { alignItems: "center", flexDirection: "row", gap: 14 },
  monogram: {
    alignItems: "center",
    borderRadius: 16,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  text: { flex: 1, gap: 2 },
});

/** An allied project from Madeira: its monogram on its colour, and a link out. */
export function HomegrownCard({ project }: { project: Homegrown }) {
  const handleOpen = () => openWeb(project.url);
  return (
    <PressableScale
      accessibilityLabel={project.name}
      accessibilityRole="link"
      onPress={handleOpen}
      scaleTo={0.98}
    >
      <Card padding={12} style={styles.card}>
        <View style={[styles.monogram, { backgroundColor: project.color }]}>
          <Text style={{ color: ink.sunInk, fontSize: 18 }} weight="bold">
            {initials(project.name)}
          </Text>
        </View>
        <View style={styles.text}>
          <Text numberOfLines={1} weight="semibold">
            {project.name}
          </Text>
          <Text numberOfLines={2} tone="muted" variant="caption">
            {project.description}
          </Text>
        </View>
        <ArrowUpRight color={ink.muted} size={18} style={{ marginRight: 6 }} />
      </Card>
    </PressableScale>
  );
}
