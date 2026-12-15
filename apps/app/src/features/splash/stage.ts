/**
 * Where things sit on the splash, in points: the islands and the lockup, both
 * centred a little above the middle of the screen, and how far out the dust
 * starts. The artwork's shapes are parsed once, here.
 */
import {
  ISLAND_PATHS,
  LETTER_PATHS,
  LOGO_SIZE,
  MARK_PIECES,
} from "../brand/paths.ts";
import { boundsOf, largestShape, pathContours } from "./shape.ts";
import type { Point, Shape } from "./shape.ts";

/**
 * Madeira alone: the artwork draws Porto Santo and the Desertas too, but the
 * app only shows the main island, the biggest of them.
 */
export const ISLAND_SHAPES: readonly Shape[] = [
  largestShape(ISLAND_PATHS.map(pathContours)),
];

export const ISLAND_BOUNDS = boundsOf(ISLAND_SHAPES);

/** The logo, as one drawing. */
export const LOCKUP_SHAPES: readonly Shape[] = [
  ...LETTER_PATHS,
  ...MARK_PIECES.map((piece) => piece.d),
].map(pathContours);

/** The lockup's width: a share of the screen, up to a cap on wide ones. */
const LOCKUP = { cap: 182, share: 0.43 } as const;

/** The islands' width, and their height as a share of the screen, for short ones. */
const ISLANDS = { cap: 380, heightShare: 0.42, share: 0.86 } as const;

/** Both sit this far down the screen, a touch above the middle, where the eye rests. */
const CENTRE = 0.47;

/** How far the dust can start from the centre, as a share of the screen's longer side. */
const REACH = 0.5;

export interface Placement {
  left: number;
  /** Points per unit of the source artwork. */
  scale: number;
  top: number;
}

export interface SplashStage {
  centre: Point;
  islands: Placement;
  lockup: Placement;
  /** The dust's outer radius, in points. */
  reach: number;
}

export const splashStage = (width: number, height: number): SplashStage => {
  const centre = { x: width / 2, y: height * CENTRE };
  const lockupScale =
    Math.min(width * LOCKUP.share, LOCKUP.cap) / LOGO_SIZE.width;
  const islandScale = Math.min(
    Math.min(width * ISLANDS.share, ISLANDS.cap) / ISLAND_BOUNDS.width,
    (height * ISLANDS.heightShare) / ISLAND_BOUNDS.height
  );
  return {
    centre,
    islands: {
      left:
        centre.x - (ISLAND_BOUNDS.left + ISLAND_BOUNDS.width / 2) * islandScale,
      scale: islandScale,
      top:
        centre.y - (ISLAND_BOUNDS.top + ISLAND_BOUNDS.height / 2) * islandScale,
    },
    lockup: {
      left: centre.x - (LOGO_SIZE.width / 2) * lockupScale,
      scale: lockupScale,
      top: centre.y - (LOGO_SIZE.height / 2) * lockupScale,
    },
    reach: Math.max(width, height) * REACH,
  };
};

/** A point of the artwork, on screen. */
export const place = (point: Point, placement: Placement): Point => ({
  x: placement.left + point.x * placement.scale,
  y: placement.top + point.y * placement.scale,
});
