import { palette } from "@/theme/colors";

/**
 * The app's look, "Expedição": a warm night, glass surfaces floating over
 * blurred photos of the island, white type and Supernova yellow for the one
 * thing to do next. Dark only for now; a light pass comes later.
 */
export const ink = {
  /** The night behind everything. */
  background: "#0f0d0b",
  /** Tinted dark, for status-bar colour and the root view. */
  backgroundRaised: "#171310",
  danger: "#ff8a7a",
  dangerSoft: "rgba(255, 138, 122, 0.14)",
  faint: "rgba(255, 255, 255, 0.4)",
  /** A quiet fill: round buttons, inputs, inner tiles on a card. */
  fill: "rgba(255, 255, 255, 0.08)",
  fillStrong: "rgba(255, 255, 255, 0.14)",
  /** What a glass surface is where there is no blur (Android, the web). */
  glass: "rgba(28, 24, 21, 0.86)",
  hairline: "rgba(255, 255, 255, 0.08)",
  line: "rgba(255, 255, 255, 0.22)",
  muted: "rgba(255, 255, 255, 0.62)",
  /** Dims what's behind a sheet. */
  scrim: "rgba(5, 3, 2, 0.6)",
  soft: "rgba(255, 255, 255, 0.78)",
  /** A solid surface for sheets and bars that must not show what's behind. */
  solid: "#1c1815",
  success: "#7ad9a1",
  successSoft: "rgba(122, 217, 161, 0.14)",
  sun: palette.primary[400],
  sunInk: palette.dark,
  sunLine: "rgba(255, 203, 5, 0.5)",
  sunSoft: "rgba(255, 203, 5, 0.16)",
  text: palette.white,
} as const;

/** The 4-point grid. */
export const space = {
  lg: 16,
  md: 12,
  sm: 8,
  xl: 20,
  xs: 4,
  xxl: 24,
  xxxl: 32,
} as const;

/** The screen's side margin. */
export const PAD = 20;

export const radius = {
  card: 26,
  chip: 8,
  input: 16,
  pill: 999,
  sheet: 32,
  thumb: 18,
  tile: 20,
} as const;

/** Hit targets: 44 pt at least, round buttons exactly. */
export const HIT = 44;

/**
 * The type scale. Caps are the small spaced labels above sections and on
 * tags; numbers in stats, prices and XP use tabular figures.
 */
export const type = {
  body: { fontSize: 16, lineHeight: 22 },
  callout: { fontSize: 15, lineHeight: 20 },
  caps: { fontSize: 11, letterSpacing: 1.8, lineHeight: 14 },
  capsSmall: { fontSize: 9, letterSpacing: 1.4, lineHeight: 12 },
  caption: { fontSize: 13, lineHeight: 18 },
  display: { fontSize: 40, letterSpacing: -1.4, lineHeight: 44 },
  headline: { fontSize: 19, letterSpacing: -0.3, lineHeight: 24 },
  number: { fontSize: 24, letterSpacing: -0.6, lineHeight: 28 },
  title: { fontSize: 30, letterSpacing: -0.9, lineHeight: 34 },
} as const;

export type TypeVariant = keyof typeof type;

export const tones = {
  danger: ink.danger,
  default: ink.text,
  faint: ink.faint,
  ink: ink.sunInk,
  muted: ink.muted,
  soft: ink.soft,
  success: ink.success,
  sun: ink.sun,
} as const;

export type Tone = keyof typeof tones;
