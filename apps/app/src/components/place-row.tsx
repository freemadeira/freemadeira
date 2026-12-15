import { Image } from "expo-image";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import Store from "lucide-react-native/icons/store";
import { StyleSheet, View } from "react-native";

import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import type { Place } from "@/data/types";
import { HIT, ink, radius } from "@/theme/tokens";

const THUMB = 76;

const styles = StyleSheet.create({
  arrow: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: HIT / 2,
    height: HIT,
    justifyContent: "center",
    marginRight: 4,
    width: HIT,
  },
  row: { alignItems: "center", flexDirection: "row", gap: 14 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  text: { flex: 1, gap: 4 },
  thumb: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: radius.thumb,
    height: THUMB,
    justifyContent: "center",
    overflow: "hidden",
    width: THUMB,
  },
});

interface PlaceRowProps {
  onPress: () => void;
  place: Place;
  /** "Staff pick", translated. */
  staffPickLabel: string;
}

/** A Bitcoin spot as a glass row: photo, name, town, tags and an arrow. */
export function PlaceRow({ onPress, place, staffPickLabel }: PlaceRowProps) {
  const [photo] = place.photos;
  return (
    <PressableScale
      accessibilityLabel={`${place.name}, ${place.town}`}
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
    >
      <Card padding={10} style={styles.row}>
        <View style={styles.thumb}>
          {photo === undefined ? (
            <Store color={ink.muted} size={24} strokeWidth={1.6} />
          ) : (
            <Image
              contentFit="cover"
              source={photo}
              style={StyleSheet.absoluteFill}
              transition={200}
            />
          )}
        </View>
        <View style={styles.text}>
          <Text numberOfLines={1} style={{ fontSize: 17 }} weight="semibold">
            {place.name}
          </Text>
          <Text numberOfLines={1} tone="muted" variant="caption">
            {place.town}
          </Text>
          <View style={styles.tags}>
            <Tag label={place.categoryLabel} />
            {place.staffPick ? <Tag label={staffPickLabel} tone="sun" /> : null}
          </View>
        </View>
        <View style={styles.arrow}>
          <ArrowUpRight color={ink.text} size={18} />
        </View>
      </Card>
    </PressableScale>
  );
}
