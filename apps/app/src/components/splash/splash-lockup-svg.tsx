import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

import {
  LETTER_PATHS,
  LOGO_SIZE,
  MARK_PIECES,
} from "@/features/brand/paths.ts";
import { splashColors } from "@/features/splash/colors";

/** Room around the lockup for the glow, in artwork units. */
const MARGIN = 24;

/** The glow's centre and reach: the sun's middle, spreading past the rock. */
const GLOW = { cx: 79.7, cy: 30, r: 52 } as const;

/** The view box with its margin, for sizing the box the lockup sits in. */
export const LOCKUP_SVG_RATIO =
  (LOGO_SIZE.width + MARGIN * 2) / (LOGO_SIZE.height + MARGIN * 2);

/**
 * The splash's lockup as plain SVG, for the web, where the splash skips Skia:
 * the logo over a soft sun glow. It fills the box it is put in.
 * Decorative: the splash is hidden from screen readers.
 */
export function SplashLockupSvg() {
  return (
    <Svg
      height="100%"
      viewBox={`${-MARGIN} ${-MARGIN} ${LOGO_SIZE.width + MARGIN * 2} ${LOGO_SIZE.height + MARGIN * 2}`}
      width="100%"
    >
      <Defs>
        <RadialGradient
          cx={GLOW.cx}
          cy={GLOW.cy}
          gradientUnits="userSpaceOnUse"
          id="splash-glow"
          r={GLOW.r}
        >
          <Stop offset="0" stopColor={splashColors.glow} stopOpacity={0.5} />
          <Stop offset="0.6" stopColor={splashColors.glow} stopOpacity={0.14} />
          <Stop offset="1" stopColor={splashColors.glow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={GLOW.cx} cy={GLOW.cy} fill="url(#splash-glow)" r={GLOW.r} />
      {LETTER_PATHS.map((d) => (
        <Path d={d} fill={splashColors.letters} key={d} />
      ))}
      {MARK_PIECES.map(({ d, fill }) => (
        <Path d={d} fill={fill} key={d} />
      ))}
    </Svg>
  );
}
