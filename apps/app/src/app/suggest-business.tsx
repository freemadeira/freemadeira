import { useRouter } from "expo-router";
import MapPin from "lucide-react-native/icons/map-pin";
import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import type { GestureResponderEvent } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { DotIsland } from "@/components/dot-island";
import { Field } from "@/components/field";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { useBundle, useSuggestBusiness } from "@/data/queries";
import type { MapPoint, PlaceCategory } from "@/data/types";
import { ISLAND_SIZE } from "@/features/home/island-dots";
import { useLocale } from "@/hooks/use-locale";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

/** Card padding around the island. */
const INSET = 18;

const CATEGORIES: readonly PlaceCategory[] = [
  "cafe",
  "restaurant",
  "bar",
  "shop",
  "stay",
  "tours",
  "activities",
  "wellness",
  "services",
];

const categoryLabel = (
  category: PlaceCategory,
  locale: ReturnType<typeof useLocale>
) => {
  const labels: Record<PlaceCategory, () => string> = {
    activities: () => m.category_activities({}, { locale }),
    bar: () => m.category_bar({}, { locale }),
    cafe: () => m.category_cafe({}, { locale }),
    restaurant: () => m.category_restaurant({}, { locale }),
    services: () => m.category_services({}, { locale }),
    shop: () => m.category_shop({}, { locale }),
    stay: () => m.category_stay({}, { locale }),
    tours: () => m.category_tours({}, { locale }),
    wellness: () => m.category_wellness({}, { locale }),
  };
  return labels[category]();
};

const styles = StyleSheet.create({
  block: { gap: 12, paddingHorizontal: PAD },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  hint: { alignItems: "center", flexDirection: "row", gap: 8 },
});

/**
 * Suggesting a business for the map: its name, what it is, a pin on the
 * island and a note. The team checks it before it shows up.
 */
export default function SuggestBusiness() {
  const router = useRouter();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const { settings } = useBundle();
  const suggest = useSuggestBusiness();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PlaceCategory>("cafe");
  const [pin, setPin] = useState<MapPoint | null>(null);
  const [note, setNote] = useState("");

  const islandWidth = width - PAD * 2 - INSET * 2;
  const scale = islandWidth / ISLAND_SIZE.width;
  const ready = name.trim() !== "";

  const handleCategory = (key: PlaceCategory) => () => setCategory(key);
  const handlePin = (event: GestureResponderEvent) => {
    haptics.light();
    setPin({
      x: event.nativeEvent.locationX / scale,
      y: event.nativeEvent.locationY / scale,
    });
  };
  const handleSend = () => {
    suggest.mutate(
      {
        category,
        location: pin ?? undefined,
        name: name.trim(),
        note: note.trim(),
      },
      {
        onError: () => showToast(m.common_error_title({}, { locale }), "error"),
        onSuccess: () => {
          showToast(m.suggest_thanks({}, { locale }), "success");
          router.back();
        },
      }
    );
  };

  return (
    <StackScreen
      footer={
        <Button
          arrow
          disabled={!ready}
          label={m.suggest_send({}, { locale })}
          loading={suggest.isPending}
          onPress={handleSend}
          size="lg"
        />
      }
      title={m.suggest_title({}, { locale })}
    >
      <Animated.View entering={enterAt(1)} style={styles.block}>
        <Text tone="soft">{m.suggest_intro({}, { locale })}</Text>
        <Text tone="sun" variant="caption">
          {m.suggest_xp_hint({ points: settings.xp.suggestion }, { locale })}
        </Text>
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={styles.block}>
        <Field
          label={m.suggest_name({}, { locale })}
          maxLength={80}
          onChangeText={setName}
          placeholder={m.suggest_name_placeholder({}, { locale })}
          value={name}
        />
      </Animated.View>

      <Animated.View entering={enterAt(3)} style={styles.block}>
        <Text tone="muted" variant="caps">
          {m.suggest_category({}, { locale })}
        </Text>
        <View style={styles.chips}>
          {CATEGORIES.map((key) => (
            <Chip
              key={key}
              label={categoryLabel(key, locale)}
              onPress={handleCategory(key)}
              selected={category === key}
            />
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={enterAt(4)} style={styles.block}>
        <Text tone="muted" variant="caps">
          {m.suggest_where({}, { locale })}
        </Text>
        <Card padding={INSET} style={{ gap: 14 }}>
          <Pressable
            accessibilityHint={m.suggest_where_hint({}, { locale })}
            accessibilityLabel={m.suggest_where({}, { locale })}
            onPress={handlePin}
          >
            <DotIsland
              dotColor="rgba(255, 255, 255, 0.22)"
              spotColor={ink.sun}
              spots={pin ? [{ id: "pin", staffPick: true, ...pin }] : []}
              width={islandWidth}
            />
          </Pressable>
          <Animated.View
            entering={FadeIn.duration(200)}
            key={pin ? "set" : "unset"}
            style={styles.hint}
          >
            <MapPin color={pin ? ink.sun : ink.muted} size={15} />
            <Text tone={pin ? "soft" : "muted"} variant="caption">
              {pin
                ? m.suggest_where_set({}, { locale })
                : m.suggest_where_hint({}, { locale })}
            </Text>
          </Animated.View>
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(5)} style={styles.block}>
        <Field
          label={m.suggest_note({}, { locale })}
          maxLength={500}
          multiline
          onChangeText={setNote}
          placeholder={m.suggest_note_placeholder({}, { locale })}
          value={note}
        />
      </Animated.View>
    </StackScreen>
  );
}
