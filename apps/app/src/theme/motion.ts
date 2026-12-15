/**
 * The app's motion, from the spec: short durations, springs with little
 * bounce, and one press feel everywhere. Transform and opacity only.
 */
export const durations = {
  base: 220,
  fast: 150,
  press: 100,
  slow: 320,
} as const;

export const springs = {
  /** Most moves: settles without overshoot. */
  default: { dampingRatio: 0.9, duration: 350 },
  /** The tab bar's active pill: a touch of life. */
  pill: { dampingRatio: 0.75, duration: 400 },
  /** Springing back after a press. */
  press: { dampingRatio: 0.7, duration: 260 },
} as const;

/** How far a pressed card or button shrinks. */
export const PRESS_SCALE = 0.97;

/** Lists rise this far as they first appear, a few items apart. */
export const ENTER = { distance: 12, stagger: 40 } as const;
