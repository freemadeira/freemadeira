import { Image } from "expo-image";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Package from "lucide-react-native/icons/package";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { Photo } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { formatSats } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { ink, PAD } from "@/theme/tokens";

const THUMB = 44;

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", gap: 12 },
  text: { flex: 1, gap: 1 },
  thumb: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 12,
    height: THUMB,
    justifyContent: "center",
    overflow: "hidden",
    width: THUMB,
  },
});

interface ListingContextProps {
  listing: { id: string; photo?: Photo; priceSats?: number; title: string };
  onPress: () => void;
}

/** What the chat is about, pinned above it; tap to see the listing. */
export function ListingContext({ listing, onPress }: ListingContextProps) {
  const locale = useLocale();
  return (
    <View style={{ paddingBottom: 6, paddingHorizontal: PAD, paddingTop: 8 }}>
      <PressableScale
        accessibilityHint={m.msg_open_listing({}, { locale })}
        accessibilityLabel={listing.title}
        accessibilityRole="button"
        onPress={onPress}
        scaleTo={0.98}
      >
        <Card padding={10} style={styles.row}>
          <View style={styles.thumb}>
            {listing.photo === undefined ? (
              <Package color={ink.muted} size={18} strokeWidth={1.6} />
            ) : (
              <Image
                contentFit="cover"
                source={listing.photo}
                style={StyleSheet.absoluteFill}
              />
            )}
          </View>
          <View style={styles.text}>
            <Text tone="muted" variant="capsSmall">
              {m.msg_about({}, { locale })}
            </Text>
            <Text numberOfLines={1} variant="callout" weight="semibold">
              {listing.title}
            </Text>
            {listing.priceSats === undefined ? null : (
              <Text tabular tone="muted" variant="caption">
                {formatSats(listing.priceSats, locale)}
              </Text>
            )}
          </View>
          <ChevronRight color={ink.faint} size={18} />
        </Card>
      </PressableScale>
    </View>
  );
}
