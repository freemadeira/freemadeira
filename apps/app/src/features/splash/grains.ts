/**
 * The splash's grains of golden dust. Each one drifts in a faint spiral arm
 * around the middle of the screen, winds into its seat in the islands,
 * glimmers there a moment, then lifts off in a low arc and settles into its
 * place in the logo. Everything about a grain's path is worked out
 * once, up front; the worklets below only replay it per frame.
 */
import { between, seededRandom } from "../../lib/seeded-random.ts";
import { sorted } from "../../lib/sorted.ts";
import { LOGO_SIZE } from "../brand/paths.ts";
import { HEAT } from "./heat.ts";
import { fillPoints } from "./shape.ts";
import type { Point } from "./shape.ts";
import { ISLAND_BOUNDS, ISLAND_SHAPES, LOCKUP_SHAPES, place } from "./stage.ts";
import type { SplashStage } from "./stage.ts";
import {
  APPEAR,
  FORM,
  grainLeftAt,
  LAND,
  progress,
  RELEASE,
} from "./timeline.ts";

const TURN = Math.PI * 2;

/** The dust: arms, how far out they reach (shares of the stage's reach), and how they curl and turn. */
const DUST = {
  arms: 3,
  drift: 0.0009,
  inner: 0.3,
  outer: 1,
  scatter: 0.3,
  twist: 2.2,
} as const;

/** How far a grain rises above the straight way to its place, and sways sideways, in points. */
const LIFT = { max: 44, min: 14 } as const;
const SWAY = 10;

/** How much grains break rank, in island and lockup widths, so the handover is not a clean wipe. */
const SHUFFLE = { islands: 0.08, lockup: 0.06 } as const;

/** Dot diameter, in points. */
const SIZE = { large: 2.1, small: 1.1 } as const;

/** Brightness of a grain as dust and in the islands. */
const ALPHA = { dust: 0.45, islands: 0.8 } as const;

/** The islands glimmer: how deep the flicker goes and how fast. */
const TWINKLE = { depth: 0.35, speed: 0.012 } as const;

/** A grain stays in its seat at least this long once it has arrived. */
const SETTLE_MS = 40;

export interface Grain {
  appearAt: number;
  /** Where the dust lies before it gathers: an angle and radius around the centre. */
  dustAngle: number;
  dustRadius: number;
  formAt: number;
  formMs: number;
  landMs: number;
  lift: number;
  releaseAt: number;
  /** Its seat in the islands, and the same as an angle and radius around the centre. */
  seat: Point;
  seatAngle: number;
  seatRadius: number;
  size: number;
  sway: number;
  /** How far round the grain turns as it spirals in, in radians. */
  sweep: number;
  /** Its own beat in the islands' glimmer. */
  twinkle: number;
  /** Its place in the lockup. */
  to: Point;
}

const smooth = (t: number) => {
  "worklet";
  return t * t * (3 - 2 * t);
};

/** Eases in and out, slower at the ends than `smooth`: a rise, not a slide. */
const glide = (t: number) => {
  "worklet";
  return t * t * t * (t * (t * 6 - 15) + 10);
};

const positiveAngle = (angle: number) => ((angle % TURN) + TURN) % TURN;

/** `points` ordered along x, give or take `shuffle` points. */
const alongX = (points: Point[], shuffle: number, draw: () => number) =>
  sorted(
    points.map((point) => ({
      key: point.x + between(draw, -shuffle, shuffle),
      point,
    })),
    (left, right) => left.key - right.key
  ).map(({ point }) => point);

const makeGrain = (
  seat: Point,
  to: Point,
  /** 0 for the westernmost seat, 1 for the easternmost. */
  order: number,
  stage: SplashStage,
  draw: () => number
): Grain => {
  const reach = draw();
  const arm = Math.floor(draw() * DUST.arms);
  const dustAngle =
    (arm * TURN) / DUST.arms -
    reach * DUST.twist +
    between(draw, -DUST.scatter, DUST.scatter);
  const formAt =
    FORM.from + (FORM.until - FORM.from) * (0.7 * reach + 0.3 * draw());
  const formMs = between(draw, FORM.shortest, FORM.longest);
  const seatAngle = Math.atan2(
    seat.y - stage.centre.y,
    seat.x - stage.centre.x
  );
  const releaseAt = Math.max(
    RELEASE.from + RELEASE.spread * order + draw() * RELEASE.jitter,
    formAt + formMs + SETTLE_MS
  );
  return {
    appearAt: draw() * APPEAR.spread,
    dustAngle,
    dustRadius: stage.reach * (DUST.inner + (DUST.outer - DUST.inner) * reach),
    formAt,
    formMs,
    landMs: between(draw, LAND.shortest, LAND.longest),
    lift: between(draw, LIFT.min, LIFT.max),
    releaseAt,
    seat,
    seatAngle,
    seatRadius: Math.hypot(seat.x - stage.centre.x, seat.y - stage.centre.y),
    size: between(draw, SIZE.small, SIZE.large),
    sway: between(draw, -SWAY, SWAY),
    sweep: positiveAngle(seatAngle - (dustAngle + DUST.drift * formAt)),
    to,
    twinkle: draw() * TURN,
  };
};

/**
 * `count` grains for a splash on `stage`, the same every time for the same
 * seed. Seats and places are both ordered west to east, so each grain rises
 * more or less straight up into the lockup, and the west leaves first.
 */
export const makeGrains = (
  stage: SplashStage,
  count: number,
  seed: number
): Grain[] => {
  const draw = seededRandom(seed);
  const islandsWidth = ISLAND_BOUNDS.width * stage.islands.scale;
  const lockupWidth = LOGO_SIZE.width * stage.lockup.scale;
  const seats = alongX(
    fillPoints(ISLAND_SHAPES, count, seed + 1).map((point) =>
      place(point, stage.islands)
    ),
    SHUFFLE.islands * islandsWidth,
    draw
  );
  const places = alongX(
    fillPoints(LOCKUP_SHAPES, count, seed + 2).map((point) =>
      place(point, stage.lockup)
    ),
    SHUFFLE.lockup * lockupWidth,
    draw
  );
  const last = Math.max(seats.length - 1, 1);
  return seats.flatMap((seat, index) => {
    const to = places[index];
    return to ? [makeGrain(seat, to, index / last, stage, draw)] : [];
  });
};

/** Where `grain` is `ms` into the splash, around `centre`. */
export const grainPositionAt = (
  grain: Grain,
  ms: number,
  centre: Point
): Point => {
  "worklet";
  if (ms >= grain.releaseAt) {
    const u = progress(ms, grain.releaseAt, grain.landMs);
    const along = glide(u);
    const arc = Math.sin(Math.PI * u);
    return {
      x: grain.seat.x + (grain.to.x - grain.seat.x) * along + grain.sway * arc,
      y: grain.seat.y + (grain.to.y - grain.seat.y) * along - grain.lift * arc,
    };
  }
  if (ms < grain.formAt) {
    const angle = grain.dustAngle + DUST.drift * ms;
    return {
      x: centre.x + grain.dustRadius * Math.cos(angle),
      y: centre.y + grain.dustRadius * Math.sin(angle),
    };
  }
  const formed = smooth(progress(ms, grain.formAt, grain.formMs));
  const angle = grain.seatAngle - grain.sweep * (1 - formed);
  const radius =
    grain.dustRadius + (grain.seatRadius - grain.dustRadius) * formed;
  return {
    x: centre.x + radius * Math.cos(angle),
    y: centre.y + radius * Math.sin(angle),
  };
};

export interface GrainGlow {
  alpha: number;
  /** 0–1 along the heat ramp. */
  heat: number;
}

/** How bright and how hot `grain` is `ms` into the splash. */
export const grainGlowAt = (grain: Grain, ms: number): GrainGlow => {
  "worklet";
  const shown = progress(ms, grain.appearAt, APPEAR.ms) * grainLeftAt(ms);
  if (ms >= grain.releaseAt) {
    const landed = progress(ms, grain.releaseAt, grain.landMs);
    return {
      alpha: shown * (ALPHA.islands + (1 - ALPHA.islands) * landed),
      heat: HEAT.islands + (HEAT.landed - HEAT.islands) * landed,
    };
  }
  const formed = smooth(progress(ms, grain.formAt, grain.formMs));
  const flicker =
    1 -
    formed *
      TWINKLE.depth *
      (0.5 + 0.5 * Math.sin(ms * TWINKLE.speed + grain.twinkle));
  return {
    alpha:
      shown * (ALPHA.dust + (ALPHA.islands - ALPHA.dust) * formed) * flicker,
    heat: HEAT.dust + (HEAT.islands - HEAT.dust) * formed,
  };
};

/** When the last grain has settled into the lockup. */
export const settledAt = (grains: readonly Grain[]): number =>
  Math.max(0, ...grains.map((grain) => grain.releaseAt + grain.landMs));
