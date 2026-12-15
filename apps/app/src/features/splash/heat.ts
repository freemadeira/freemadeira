/**
 * The grain's colour as it heats up, in FREE Madeira's warm colours: cold
 * dust glows a deep amber, the islands burn the orange of the site's island
 * map, and a grain turns sun yellow, then white hot, as it lands in the
 * lockup. Channels run 0–1.
 */

export interface Rgb {
  b: number;
  g: number;
  r: number;
}

export interface HeatStop extends Rgb {
  at: number;
}

const WHITE: Rgb = { b: 1, g: 1, r: 1 };

const channel = (hex: string, at: number) =>
  Number.parseInt(hex.slice(at, at + 2), 16) / 255;

/** `#rrggbb` as 0–1 channels. */
export const rgbOf = (hex: string): Rgb => ({
  b: channel(hex, 5),
  g: channel(hex, 3),
  r: channel(hex, 1),
});

/** Where on the ramp dust, the islands and a landed grain sit. */
export const HEAT = { dust: 0.15, islands: 0.5, landed: 1 } as const;

export const HEAT_RAMP: readonly HeatStop[] = [
  { at: 0, ...rgbOf("#2e1d0a") },
  { at: 0.3, ...rgbOf("#9c3f18") },
  { at: HEAT.islands, ...rgbOf("#fe6939") },
  { at: 0.75, ...rgbOf("#ffcb05") },
  { at: HEAT.landed, ...rgbOf("#fff4cc") },
];

/** The ramp's colour at `heat`, 0–1, blending between the stops either side. */
export const heatColor = (ramp: readonly HeatStop[], heat: number): Rgb => {
  "worklet";
  // The stops are in order, so the stop below `upper` is the one before it.
  const index = ramp.findIndex((stop) => stop.at >= heat);
  const upper = ramp[index] ?? ramp.at(-1);
  const lower = ramp[index - 1] ?? upper;
  if (!(upper && lower)) {
    return WHITE;
  }
  const span = upper.at - lower.at;
  const mix = span > 0 ? (heat - lower.at) / span : 0;
  return {
    b: lower.b + (upper.b - lower.b) * mix,
    g: lower.g + (upper.g - lower.g) * mix,
    r: lower.r + (upper.r - lower.r) * mix,
  };
};
