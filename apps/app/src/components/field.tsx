import Search from "lucide-react-native/icons/search";
import X from "lucide-react-native/icons/x";
import type { ReactNode } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import type { StyleProp, TextInputProps, ViewStyle } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import { fonts } from "@/theme/fonts";
import { ink, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderColor: ink.hairline,
    borderRadius: radius.input,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 16,
  },
  clear: {
    alignItems: "center",
    backgroundColor: ink.fillStrong,
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    width: 22,
  },
  input: {
    color: ink.text,
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 16,
    paddingVertical: 14,
  },
  label: { gap: 8 },
  multiline: { minHeight: 120, textAlignVertical: "top" },
});

type FieldProps = Omit<TextInputProps, "style"> & {
  /** What sits at the end of the box: a unit, a button. */
  end?: ReactNode;
  /** A hint under the box. */
  hint?: string;
  label?: string;
  start?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A text field on the night: a soft box, white text, an optional label and hint. */
export function Field({
  end,
  hint,
  label,
  multiline,
  start,
  style,
  ...props
}: FieldProps) {
  return (
    <View style={[styles.label, style]}>
      {label ? (
        <Text tone="muted" variant="caps">
          {label}
        </Text>
      ) : null}
      <View
        style={[styles.box, multiline ? { alignItems: "flex-start" } : null]}
      >
        {start}
        <TextInput
          accessibilityLabel={label ?? props.placeholder}
          cursorColor={ink.sun}
          multiline={multiline}
          placeholderTextColor={ink.faint}
          selectionColor={ink.sun}
          style={[styles.input, multiline ? styles.multiline : null]}
          {...props}
        />
        {end}
      </View>
      {hint ? (
        <Text tone="faint" variant="caption">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

interface SearchFieldProps {
  onChange: (text: string) => void;
  placeholder: string;
  style?: StyleProp<ViewStyle>;
  value: string;
  /** "Clear search", for screen readers. */
  clearLabel: string;
}

/** A search box with a clear button once there's something to clear. */
export function SearchField({
  clearLabel,
  onChange,
  placeholder,
  style,
  value,
}: SearchFieldProps) {
  return (
    <Field
      autoCapitalize="none"
      autoCorrect={false}
      end={
        value.length > 0 ? (
          <PressableScale
            accessibilityLabel={clearLabel}
            haptic="selection"
            hitSlop={12}
            onPress={() => onChange("")}
          >
            <View style={styles.clear}>
              <X color={ink.text} size={13} strokeWidth={2.4} />
            </View>
          </PressableScale>
        ) : null
      }
      onChangeText={onChange}
      placeholder={placeholder}
      returnKeyType="search"
      start={<Search color={ink.muted} size={18} strokeWidth={2} />}
      style={style}
      value={value}
    />
  );
}

/** Splits `text` into parts that match any of `terms` (case- and accent-insensitive) and parts that don't. */
/** Lower case, without accents: "Câmara" → "camara". */
const fold = (value: string) =>
  value
    .normalize("NFD")
    .replaceAll(/[̀-ͯ]/gu, "")
    .toLowerCase();

export const splitMatches = (text: string, terms: readonly string[]) => {
  const folded = fold(text);
  const wanted = terms.map(fold).filter((term) => term.length > 0);
  const marks = Array.from({ length: text.length }, () => false);
  for (const term of wanted) {
    let from = folded.indexOf(term);
    while (from !== -1) {
      for (let index = from; index < from + term.length; index += 1) {
        marks[index] = true;
      }
      from = folded.indexOf(term, from + term.length);
    }
  }
  const parts: { match: boolean; text: string }[] = [];
  // UTF-16 units, as indexOf counts them.
  for (const [index, char] of text.split("").entries()) {
    const match = marks[index] ?? false;
    const last = parts.at(-1);
    if (last && last.match === match) {
      last.text += char;
    } else {
      parts.push({ match, text: char });
    }
  }
  return parts;
};
