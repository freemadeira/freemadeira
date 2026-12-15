import {
  ImpactFeedbackStyle,
  NotificationFeedbackType,
  impactAsync,
  notificationAsync,
  selectionAsync,
} from "expo-haptics";
import { Platform } from "react-native";

const enabled = Platform.OS === "ios" || Platform.OS === "android";

const ignore = () => null;

/**
 * The feedback the spec names, one per kind of moment: selection for tabs
 * and chips, light for presses and toggles, success for a finished task,
 * warning before something destructive. Silent on the web.
 */
export const haptics = {
  light: () => {
    if (enabled) {
      impactAsync(ImpactFeedbackStyle.Light).catch(ignore);
    }
  },
  selection: () => {
    if (enabled) {
      selectionAsync().catch(ignore);
    }
  },
  success: () => {
    if (enabled) {
      notificationAsync(NotificationFeedbackType.Success).catch(ignore);
    }
  },
  warning: () => {
    if (enabled) {
      notificationAsync(NotificationFeedbackType.Warning).catch(ignore);
    }
  },
} as const;

export type HapticKind = keyof typeof haptics;
