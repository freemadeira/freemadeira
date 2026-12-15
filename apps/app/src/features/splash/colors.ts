import { colors, palette } from "@/theme/colors";

/**
 * The splash is always on the warm night, whatever the device's scheme:
 * golden dust needs a dark ground to shine. The night is the app's dark
 * background, so the native splash, the animated one and the dark app are
 * one colour.
 */
export const splashColors = {
  glow: palette.primary[400],
  letters: colors.dark.foreground,
  night: colors.dark.background,
} as const;
