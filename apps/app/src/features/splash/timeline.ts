/**
 * The splash, in milliseconds from its first frame: golden dust drifts in and
 * gathers into the islands, the islands rise and flow into the logo, the
 * crisp logo takes over and glows, then it holds until the
 * app is ready, fades to the night background and lets the screen behind
 * fade in. Timings live here rather than in the components so they can be
 * reasoned about and tested.
 */

/** A launch covers the app at a cold start; a replay lets taps through, for trying it out. */
export type SplashMode = "launch" | "replay";

/** Dust fades in over the first few frames, not all at once. */
export const APPEAR = { ms: 260, spread: 200 } as const;

/** Each grain starts its way into the islands somewhere in `from`–`until`, the near ones first. */
export const FORM = {
  from: 30,
  longest: 500,
  shortest: 380,
  until: 280,
} as const;

/** When every grain has reached the islands. */
export const ISLANDS_MS = FORM.until + FORM.longest;

/**
 * Grains leave the islands from west to east over `spread`, give or take
 * `jitter`, so the islands are seen whole first and then lift like a sunrise.
 */
export const RELEASE = { from: 820, jitter: 60, spread: 320 } as const;

/** From leaving the islands to resting in the lockup. */
export const LAND = { longest: 560, shortest: 420 } as const;

/** The grain hands over to the crisp lockup, which glows and then calms. */
export const SOLID = { at: 1600, glowMs: 600, ms: 240 } as const;

/** When the lockup is whole and still. */
export const ASSEMBLED_MS = SOLID.at + SOLID.ms;

/** The finished lockup holds at least this long before it may leave. */
export const HOLD_MS = 380;

/** Under Reduce Motion, and on the web, the lockup fades in, with no particles. */
export const CALM_IN_MS = 300;

/** Leaving: the lockup fades into the night, the night holds, then it lifts. */
export const EXIT = { darkMs: 100, fadeMs: 280, revealMs: 320 } as const;

export const EXIT_MS = EXIT.fadeMs + EXIT.darkMs + EXIT.revealMs;

export const progress = (ms: number, from: number, duration: number) => {
  "worklet";
  return Math.min(Math.max((ms - from) / duration, 0), 1);
};

export interface SplashLeaveGate {
  /** No particles: the calm fade-in is all there is. */
  calm: boolean;
  elapsed: number;
  /** The screen behind can be shown. */
  ready: boolean;
}

/**
 * The splash starts to leave on the later of its own hold and the app being
 * ready. While the app is still loading it rests on the finished lockup.
 */
export const splashCanLeave = ({
  calm,
  elapsed,
  ready,
}: SplashLeaveGate): boolean => {
  "worklet";
  const earliest = (calm ? CALM_IN_MS : ASSEMBLED_MS) + HOLD_MS;
  return ready && elapsed >= earliest;
};

export interface SplashFrame {
  /** Opacity of everything drawn: drops first, to fade into the night. */
  content: number;
  /** Opacity of the night cover: lifts last, to reveal the screen behind. */
  cover: number;
  /** The exit has run its course and the splash can unmount. */
  done: boolean;
}

/** The exit `elapsed` ms in, for a splash that began to leave at `leftAt`, or has not yet (null). */
export const splashExitAt = (
  elapsed: number,
  leftAt: number | null
): SplashFrame => {
  "worklet";
  if (leftAt === null) {
    return { content: 1, cover: 1, done: false };
  }
  const sinceLeave = elapsed - leftAt;
  return {
    content: 1 - progress(sinceLeave, 0, EXIT.fadeMs),
    cover: 1 - progress(sinceLeave, EXIT.fadeMs + EXIT.darkMs, EXIT.revealMs),
    done: sinceLeave >= EXIT_MS,
  };
};

/** Resting glow behind the lockup once it has calmed, as a share of the peak. */
const GLOW_REST = 0.45;

export interface LockupFrame {
  glow: number;
  /** Opacity of the crisp lockup. */
  lockup: number;
}

/** The crisp lockup and its glow `elapsed` ms in. */
export const lockupAt = (elapsed: number, calm: boolean): LockupFrame => {
  "worklet";
  if (calm) {
    const shown = progress(elapsed, 0, CALM_IN_MS);
    return { glow: shown * GLOW_REST, lockup: shown };
  }
  const lockup = progress(elapsed, SOLID.at, SOLID.ms);
  const calmed = progress(elapsed, ASSEMBLED_MS, SOLID.glowMs);
  return { glow: lockup * (1 - (1 - GLOW_REST) * calmed), lockup };
};

/** How much of the grain is left once the crisp lockup takes over. */
export const grainLeftAt = (elapsed: number): number => {
  "worklet";
  return 1 - progress(elapsed, SOLID.at, SOLID.ms);
};
