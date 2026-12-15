import { ISLAND_SIZE, islandDots } from "@/features/home/island-dots.ts";

/** A lit dot: a Bitcoin spot, a meeting place, a pin. In the island artwork's units. */
export interface MapSpot {
  id: string;
  /** Breathes with a soft ring. */
  staffPick: boolean;
  x: number;
  y: number;
}

export interface DotIslandProps {
  dotColor: string;
  spotColor: string;
  spots: readonly MapSpot[];
  /** Its width in points; the height follows the islands' shape. */
  width: number;
}

/** Dots across the islands' width. */
const COLUMNS = 70;

/** One breath of a staff pick's ring. */
export const PULSE_MS = 2200;

/** The dots and spots scaled to `width`, shared by the native and web views. */
export const dotIslandLayout = (width: number, spots: readonly MapSpot[]) => {
  const scale = width / ISLAND_SIZE.width;
  const step = ISLAND_SIZE.width / COLUMNS;
  return {
    dotRadius: step * scale * 0.26,
    dots: islandDots(step).map((dot) => ({
      x: dot.x * scale,
      y: dot.y * scale,
    })),
    height: ISLAND_SIZE.height * scale,
    placed: spots.map((spot) => ({
      ...spot,
      x: spot.x * scale,
      y: spot.y * scale,
    })),
    spotRadius: step * scale * 0.42,
  };
};
