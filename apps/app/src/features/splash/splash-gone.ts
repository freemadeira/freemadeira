import { useSyncExternalStore } from "react";

/**
 * Whether the launch splash has lifted off the screen. It is set once per
 * process, so a screen mounted later finds the splash already gone and can
 * play its entrance at once, while the first screen waits for it.
 */
const store = { gone: false, listeners: new Set<() => void>() };

export const markSplashGone = (): void => {
  store.gone = true;
  for (const listener of store.listeners) {
    listener();
  }
};

const subscribe = (listener: () => void) => {
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
};

const isGone = () => store.gone;

export const useSplashGone = (): boolean =>
  useSyncExternalStore(subscribe, isGone, isGone);
