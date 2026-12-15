/**
 * Madeira as a grid of dots, the way the splash's dust settles: a calm,
 * map-like picture of the island for previews, until the map engine is
 * chosen. Points are in the island artwork's units, measured from its top
 * left.
 */
import { spansAt } from "../splash/shape.ts";
import type { Point } from "../splash/shape.ts";
import { ISLAND_BOUNDS, ISLAND_SHAPES } from "../splash/stage.ts";

export interface IslandSize {
  height: number;
  width: number;
}

export const ISLAND_SIZE: IslandSize = {
  height: ISLAND_BOUNDS.height,
  width: ISLAND_BOUNDS.width,
};

/**
 * Dots on a hex grid `step` apart, every other row shifted by half a step,
 * kept where they fall inside the island.
 */
export const islandDots = (step: number): Point[] => {
  const rows = Math.floor(ISLAND_BOUNDS.height / step);
  return Array.from({ length: rows }, (_, row) => {
    const y = ISLAND_BOUNDS.top + (row + 0.5) * step;
    const shift = row % 2 === 0 ? 0 : step / 2;
    return spansAt(ISLAND_SHAPES, y).flatMap((span) => {
      const first = Math.ceil((span.from - shift) / step);
      const last = Math.floor((span.to - shift) / step);
      return Array.from(
        { length: Math.max(last - first + 1, 0) },
        (_cell, col) => ({
          x: (first + col) * step + shift - ISLAND_BOUNDS.left,
          y: y - ISLAND_BOUNDS.top,
        })
      );
    });
  }).flat();
};

/**
 * The dot nearest to a spot given as a share of the island's width and
 * height (0, 0 at its top left), so a town lands on land, never at sea.
 */
export const onIsland = (
  share: { u: number; v: number },
  dots: readonly Point[]
): Point => {
  const target = {
    x: share.u * ISLAND_BOUNDS.width,
    y: share.v * ISLAND_BOUNDS.height,
  };
  const nearest = { distance: Number.POSITIVE_INFINITY, point: target };
  for (const dot of dots) {
    const distance = Math.hypot(dot.x - target.x, dot.y - target.y);
    if (distance < nearest.distance) {
      nearest.distance = distance;
      nearest.point = dot;
    }
  }
  return nearest.point;
};
