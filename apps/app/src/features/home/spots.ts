import type { MapSpot } from "@/components/dot-island.types";
import type { Place } from "@/data/types";

/** Places as lit dots on the island; staff picks breathe. */
export const placeSpots = (places: readonly Place[]): MapSpot[] =>
  places.map((place) => ({
    id: place.id,
    staffPick: place.staffPick,
    x: place.location.x,
    y: place.location.y,
  }));

/** Funchal's coordinates, the way a chart would write them. */
export const FUNCHAL_COORDINATES = "32°39′N 16°54′W";
