import { StyleSheet, View } from "react-native";

import { Highlight } from "@/components/highlight";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import type { Listing } from "@/data/types";
import { conditionLabel, dayMonth } from "@/features/town-square/labels";
import { ListingPhoto } from "@/features/town-square/listing-photo";
import { Price } from "@/features/town-square/price";
import { useLocale } from "@/hooks/use-locale";
import { formatSats } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { radius } from "@/theme/tokens";

/** The card's inset around its photo. */
const INSET = 8;

const styles = StyleSheet.create({
  body: { gap: 6, paddingBottom: 6, paddingHorizontal: 6, paddingTop: 10 },
  meta: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  title: { minHeight: 40 },
});

interface ListingCardProps {
  /** Everything (condition, euros, "until"), for signed-in people. */
  full: boolean;
  listing: Listing;
  onPress: () => void;
  /** The words searched for, picked out in the title. */
  terms: readonly string[];
  width: number;
}

/** A listing in Town Square's grid: its photo, name and price. */
export function ListingCard({
  full,
  listing,
  onPress,
  terms,
  width,
}: ListingCardProps) {
  const locale = useLocale();
  return (
    <PressableScale
      accessibilityLabel={`${listing.title}, ${formatSats(listing.priceSats, locale)}`}
      accessibilityRole="button"
      onPress={onPress}
    >
      <Card padding={INSET} style={{ width }}>
        <ListingPhoto
          category={listing.category}
          photo={listing.photos[0]}
          radius={radius.thumb}
          size={width - INSET * 2}
        />
        <View style={styles.body}>
          <Highlight
            numberOfLines={2}
            style={styles.title}
            terms={terms}
            variant="callout"
            weight="medium"
          >
            {listing.title}
          </Highlight>
          <Price eur={full} sats={listing.priceSats} />
          {full ? (
            <View style={styles.meta}>
              <Tag label={conditionLabel(listing.condition, locale)} />
              {listing.activeUntil ? (
                <Text numberOfLines={1} tone="faint" variant="caption">
                  {m.ts_active_until(
                    { date: dayMonth(listing.activeUntil, locale) },
                    { locale }
                  )}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </Card>
    </PressableScale>
  );
}
