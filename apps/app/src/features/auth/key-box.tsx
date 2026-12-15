import Copy from "lucide-react-native/icons/copy";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Text } from "@/components/text";
import { ink, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  box: {
    backgroundColor: ink.fill,
    borderColor: ink.sunLine,
    borderRadius: radius.input,
    borderWidth: 1,
    gap: 14,
    padding: 16,
  },
  key: { fontSize: 15, letterSpacing: 0.6, lineHeight: 23 },
});

interface KeyBoxProps {
  copyLabel: string;
  onCopy: () => void;
  value: string;
}

/** A key shown in full, selectable, with a copy button under it. */
export function KeyBox({ copyLabel, onCopy, value }: KeyBoxProps) {
  return (
    <View style={styles.box}>
      <Text selectable style={styles.key} tabular weight="medium">
        {value}
      </Text>
      <Button
        icon={Copy}
        label={copyLabel}
        onPress={onCopy}
        size="sm"
        variant="secondary"
      />
    </View>
  );
}
