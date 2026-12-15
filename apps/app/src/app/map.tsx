import { useRouter } from "expo-router";
import MapPinPlus from "lucide-react-native/icons/map-pin-plus";
import Store from "lucide-react-native/icons/store";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { DotIsland } from "@/components/dot-island";
import { EmptyState } from "@/components/empty-state";
import { PlaceRow } from "@/components/place-row";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { useBundle } from "@/data/queries";
import type { Place, PlaceCategory } from "@/data/types";
import { FUNCHAL_COORDINATES, placeSpots } from "@/features/home/spots";
import { useLocale } from "@/hooks/use-locale";
import { sorted } from "@/lib/sorted";
import { m } from "@/paraglide/messages.js";
import { enterAt } from "@/theme/enter";
import { springs } from "@/theme/motion";
import { ink, PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  spread: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

interface Category {
  count: number;
  key: PlaceCategory;
  label: string;
}

/** The categories the places fall in, most common first. */
const categoriesOf = (places: readonly Place[]): Category[] => {
  const counts = new Map<PlaceCategory, Category>();
  for (const place of places) {
    const known = counts.get(place.category);
    counts.set(place.category, {
      count: (known?.count ?? 0) + 1,
      key: place.category,
      label: place.categoryLabel,
    });
  }
  return sorted([...counts.values()], (a, b) => b.count - a.count);
};

/** Staff picks first, then by name. */
const byPick = (a: Place, b: Place) =>
  Number(b.staffPick) - Number(a.staffPick) || a.name.localeCompare(b.name);

const transition = LinearTransition.springify()
  .dampingRatio(springs.default.dampingRatio)
  .duration(springs.default.duration);

/**
 * The full map, for now a placeholder: the island in dots with every spot
 * lit, a category filter that dims the rest, and the places as a list. The
 * real map engine comes later.
 */
export default function MapScreen() {
  const router = useRouter();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const { places } = useBundle();
  const [category, setCategory] = useState<PlaceCategory | null>(null);

  const categories = categoriesOf(places);
  const shown = sorted(
    category ? places.filter((place) => place.category === category) : places,
    byPick
  );
  const staffPick = m.common_staff_pick({}, { locale });

  const handleAll = () => setCategory(null);
  const handleCategory = (key: PlaceCategory) => () =>
    setCategory((current) => (current === key ? null : key));
  const handlePlace = (place: Place) => () => router.push(`/place/${place.id}`);
  const handleSuggest = () => router.push("/suggest-business");

  return (
    <StackScreen
      eyebrow={FUNCHAL_COORDINATES}
      footer={
        <Button
          icon={MapPinPlus}
          label={m.map_suggest({}, { locale })}
          onPress={handleSuggest}
          variant="secondary"
        />
      }
      gap={20}
      title={m.map_title({}, { locale })}
    >
      <Animated.View entering={enterAt(1)} style={{ paddingHorizontal: PAD }}>
        <Card style={{ gap: 14 }}>
          <View style={styles.spread}>
            <Text tone="muted" variant="caps">
              {m.map_count({ count: shown.length }, { locale })}
            </Text>
            <Text style={{ fontSize: 10 }} tone="muted" variant="caps">
              {m.common_coming_soon({}, { locale })}
            </Text>
          </View>
          <DotIsland
            dotColor="rgba(255, 255, 255, 0.2)"
            spotColor={ink.sun}
            spots={placeSpots(shown)}
            width={width - PAD * 2 - 36}
          />
          <Text tone="muted" variant="caption">
            {m.map_soon({}, { locale })}
          </Text>
        </Card>
      </Animated.View>

      {categories.length > 0 ? (
        <Animated.View entering={enterAt(2)}>
          <ScrollView
            contentContainerStyle={{ gap: 8, paddingHorizontal: PAD }}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            <Chip
              count={places.length}
              label={m.map_all({}, { locale })}
              onPress={handleAll}
              selected={category === null}
            />
            {categories.map((each) => (
              <Chip
                count={each.count}
                key={each.key}
                label={each.label}
                onPress={handleCategory(each.key)}
                selected={category === each.key}
              />
            ))}
          </ScrollView>
        </Animated.View>
      ) : null}

      <View style={{ gap: 10, paddingHorizontal: PAD }}>
        {shown.length > 0 ? (
          shown.map((place, index) => (
            <Animated.View
              entering={index < 8 ? enterAt(index + 3) : FadeIn}
              key={place.id}
              layout={transition}
            >
              <PlaceRow
                onPress={handlePlace(place)}
                place={place}
                staffPickLabel={staffPick}
              />
            </Animated.View>
          ))
        ) : (
          <EmptyState icon={Store} title={m.map_empty({}, { locale })} />
        )}
      </View>
    </StackScreen>
  );
}
