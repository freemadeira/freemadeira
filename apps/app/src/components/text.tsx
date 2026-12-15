import { Text as NativeText, StyleSheet } from "react-native";
import type { TextProps as NativeTextProps } from "react-native";

import { fonts } from "@/theme/fonts";
import { tones, type } from "@/theme/tokens";
import type { Tone, TypeVariant } from "@/theme/tokens";

const weights = {
  bold: "700",
  medium: "500",
  regular: "400",
  semibold: "600",
} as const;

export type Weight = keyof typeof weights;

const styles = StyleSheet.create({
  caps: { textTransform: "uppercase" },
  tabular: { fontVariant: ["tabular-nums"] },
  text: { fontFamily: fonts.sans },
});

type TextProps = NativeTextProps & {
  /** Tabular figures, for numbers that change or line up. */
  tabular?: boolean;
  tone?: Tone;
  variant?: TypeVariant;
  weight?: Weight;
};

/** Text in the brand's typeface, on the type scale, white by default. */
export function Text({
  style,
  tabular = false,
  tone = "default",
  variant = "body",
  weight,
  ...props
}: TextProps) {
  const caps = variant === "caps" || variant === "capsSmall";
  return (
    <NativeText
      style={[
        styles.text,
        type[variant],
        caps ? styles.caps : null,
        tabular ? styles.tabular : null,
        {
          color: tones[tone],
          fontWeight: weights[weight ?? (caps ? "semibold" : "regular")],
        },
        style,
      ]}
      {...props}
    />
  );
}
