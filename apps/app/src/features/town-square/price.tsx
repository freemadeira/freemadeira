import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import { useBundle } from "@/data/queries";
import { useLocale } from "@/hooks/use-locale";
import { formatEur, formatNumber, formatSats, satsToEur } from "@/lib/format";

const styles = StyleSheet.create({
  hero: { gap: 2 },
  heroLine: { alignItems: "baseline", flexDirection: "row", gap: 8 },
});

interface PriceProps {
  /** The euro value alongside. */
  eur?: boolean;
  sats: number;
  /** `hero` on a listing's page, `card` in lists. */
  size?: "card" | "hero";
}

/** A price in sats, with what it is in euros at today's rate. */
export function Price({ eur = true, sats, size = "card" }: PriceProps) {
  const locale = useLocale();
  const { rate } = useBundle();
  const euros = `≈ ${formatEur(satsToEur(sats, rate), locale)}`;

  if (size === "hero") {
    return (
      <View style={styles.hero}>
        <View style={styles.heroLine}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            numberOfLines={1}
            style={{ flexShrink: 1 }}
            tabular
            variant="title"
            weight="semibold"
          >
            {formatNumber(sats, locale)}
          </Text>
          <Text tone="muted" variant="callout" weight="medium">
            sats
          </Text>
        </View>
        {eur ? (
          <Text tabular tone="muted" variant="callout">
            {euros}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View>
      <Text
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        numberOfLines={1}
        tabular
        variant="callout"
        weight="semibold"
      >
        {formatSats(sats, locale)}
      </Text>
      {eur ? (
        <Text numberOfLines={1} tabular tone="muted" variant="caption">
          {euros}
        </Text>
      ) : null}
    </View>
  );
}
