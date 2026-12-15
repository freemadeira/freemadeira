import { colors } from "@/theme/colors";
import type { ColorScheme, Colors } from "@/theme/colors";

/**
 * The app's colour scheme: dark only for now, the Expedição night. Light
 * mode, following the device, comes in a later design pass.
 */
export function useTheme(): { colors: Colors; scheme: ColorScheme } {
  return { colors: colors.dark, scheme: "dark" };
}
