import { useRouter } from "expo-router";
import Heart from "lucide-react-native/icons/heart";
import { StyleSheet, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { EmptyState } from "@/components/empty-state";
import { PlaceRow } from "@/components/place-row";
import { StackScreen } from "@/components/screen";
import { useBundle } from "@/data/queries";
import type { Place } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  list: { gap: 12, paddingHorizontal: PAD },
});

/** Spots pinned from the map or a place's sheet, in the order they were pinned. */
export default function FavouritesScreen() {
  const locale = useLocale();
  const router = useRouter();
  const favourites = useSession((state) => state.favourites);
  const { places } = useBundle();
  const pinned = favourites
    .map((id) => places.find((place) => place.id === id))
    .filter((place): place is Place => place !== undefined);
  const handleMap = () => router.push("/map");

  return (
    <StackScreen title={m.me_favourites({}, { locale })}>
      <View style={styles.list}>
        {pinned.length === 0 ? (
          <Animated.View entering={enterAt(0)}>
            <EmptyState
              action={{
                label: m.me_favourites_open_map({}, { locale }),
                onPress: handleMap,
              }}
              body={m.me_favourites_empty_body({}, { locale })}
              icon={Heart}
              title={m.me_favourites_empty_title({}, { locale })}
            />
          </Animated.View>
        ) : null}
        {pinned.map((place, index) => (
          <Animated.View
            entering={enterAt(index)}
            exiting={FadeOut.duration(160)}
            key={place.id}
            layout={LinearTransition.duration(240)}
          >
            <PlaceRow
              onPress={() => router.push(`/place/${place.id}`)}
              place={place}
              staffPickLabel={m.common_staff_pick({}, { locale })}
            />
          </Animated.View>
        ))}
      </View>
    </StackScreen>
  );
}
