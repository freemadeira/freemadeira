import { hideAsync, preventAutoHideAsync } from "expo-splash-screen";

/**
 * Keeps the native splash, a plain warm night, up until the animated splash
 * is laid out: the animated one starts on the same night, so the handover
 * cannot be seen. Called before the first render.
 */
export const holdNativeSplash = (): void => {
  void preventAutoHideAsync();
};

export const hideNativeSplash = (): void => {
  void hideAsync();
};
