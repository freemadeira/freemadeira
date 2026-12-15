import type { SplashMode } from "@/features/splash/timeline.ts";

/** The same on every platform, so the root layout need not know which one it got. */
export interface AnimatedSplashProps {
  mode?: SplashMode;
  /** The overlay has faded away and can unmount. */
  onGone: () => void;
  /** First frame is on screen, so the native splash can be torn down. */
  onReady?: () => void;
  /** The screen behind can be shown: the splash leaves once its lockup has also held. */
  ready: boolean;
}
