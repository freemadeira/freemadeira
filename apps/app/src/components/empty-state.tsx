import type { LucideIcon } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  card: { alignItems: "center", gap: 10, paddingVertical: 32 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 28,
    height: 56,
    justifyContent: "center",
    marginBottom: 6,
    width: 56,
  },
});

interface EmptyStateProps {
  action?: { label: string; onPress: () => void };
  body?: string;
  icon: LucideIcon;
  title: string;
}

/** What a list shows when there's nothing in it, or when it failed to load. */
export function EmptyState({
  action,
  body,
  icon: Icon,
  title,
}: EmptyStateProps) {
  const handleAction = () => action?.onPress();
  return (
    <Card style={styles.card}>
      <View style={styles.icon}>
        <Icon color={ink.sun} size={24} strokeWidth={1.8} />
      </View>
      <Text
        style={{ textAlign: "center" }}
        variant="headline"
        weight="semibold"
      >
        {title}
      </Text>
      {body ? (
        <Text style={{ textAlign: "center" }} tone="muted" variant="callout">
          {body}
        </Text>
      ) : null}
      {action ? (
        <Button
          label={action.label}
          onPress={handleAction}
          size="sm"
          style={{ marginTop: 8 }}
          variant="secondary"
        />
      ) : null}
    </Card>
  );
}
