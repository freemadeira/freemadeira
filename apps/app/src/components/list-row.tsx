import type { LucideIcon } from "lucide-react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Fragment } from "react";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { HapticKind } from "@/lib/haptics";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  divider: {
    backgroundColor: ink.hairline,
    height: StyleSheet.hairlineWidth,
    marginLeft: 64,
  },
  icon: {
    alignItems: "center",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    minHeight: 60,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  text: { flex: 1, gap: 2 },
});

interface ListRowProps {
  /** Red, for log out and delete. */
  danger?: boolean;
  /** Something after the label: a switch, a value, a badge. Rows with `onPress` get a chevron unless this is set. */
  end?: ReactNode;
  haptic?: HapticKind | false;
  icon?: LucideIcon;
  label: string;
  onPress?: () => void;
  sublabel?: string;
}

/** A row in a grouped list: settings, links, menu items. */
export function ListRow({
  danger = false,
  end,
  haptic = "light",
  icon: Icon,
  label,
  onPress,
  sublabel,
}: ListRowProps) {
  const content = (
    <View style={styles.row}>
      {Icon ? (
        <View
          style={[
            styles.icon,
            { backgroundColor: danger ? ink.dangerSoft : ink.fill },
          ]}
        >
          <Icon
            color={danger ? ink.danger : ink.text}
            size={18}
            strokeWidth={1.9}
          />
        </View>
      ) : null}
      <View style={styles.text}>
        <Text
          tone={danger ? "danger" : "default"}
          variant="body"
          weight="medium"
        >
          {label}
        </Text>
        {sublabel ? (
          <Text tone="muted" variant="caption">
            {sublabel}
          </Text>
        ) : null}
      </View>
      {end ?? (onPress ? <ChevronRight color={ink.faint} size={18} /> : null)}
    </View>
  );
  if (!onPress) {
    return content;
  }
  return (
    <PressableScale
      accessibilityRole="button"
      haptic={haptic}
      onPress={onPress}
      scaleTo={0.985}
    >
      {content}
    </PressableScale>
  );
}

/** Rows on one card, with hairlines between them. */
export function ListGroup({ children }: { children: ReactNode }) {
  const rows = (Array.isArray(children) ? children : [children])
    .flat()
    .filter(Boolean);
  return (
    <Card padding={0} style={{ paddingVertical: 4 }}>
      {rows.map((row, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- rows keep their order
        <Fragment key={index}>
          {index > 0 ? <View style={styles.divider} /> : null}
          {row}
        </Fragment>
      ))}
    </Card>
  );
}
