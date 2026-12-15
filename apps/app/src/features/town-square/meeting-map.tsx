import MapPin from "lucide-react-native/icons/map-pin";
import { StyleSheet, View } from "react-native";

import { DotIsland } from "@/components/dot-island";
import type { MapSpot } from "@/components/dot-island.types";
import { Text } from "@/components/text";
import type { MeetingPlace } from "@/data/types";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  name: { alignItems: "center", flexDirection: "row", gap: 8 },
  names: { gap: 8 },
});

/** Meeting places as lit dots on Madeira; they breathe, like staff picks. */
export const meetingSpots = (places: readonly MeetingPlace[]): MapSpot[] =>
  places.map((place) => ({
    id: place.name,
    staffPick: true,
    x: place.x,
    y: place.y,
  }));

interface MeetingMapProps {
  /** Their names under the island. */
  named?: boolean;
  places: readonly MeetingPlace[];
  width: number;
}

/** Up to three meeting places on the dot map of Madeira. */
export function MeetingMap({ named = true, places, width }: MeetingMapProps) {
  return (
    <View style={{ gap: 14 }}>
      <DotIsland
        dotColor="rgba(255, 255, 255, 0.2)"
        spotColor={ink.sun}
        spots={meetingSpots(places)}
        width={width}
      />
      {named ? (
        <View style={styles.names}>
          {places.map((place) => (
            <View key={place.name} style={styles.name}>
              <MapPin color={ink.sun} size={16} strokeWidth={2} />
              <Text variant="callout" weight="medium">
                {place.name}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
