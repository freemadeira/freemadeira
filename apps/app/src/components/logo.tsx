import Svg, { Path } from "react-native-svg";

import {
  LETTER_PATHS,
  LOGO_SIZE,
  MARK_PIECES,
} from "@/features/brand/paths.ts";

interface LogoProps {
  /** The letters' colour; the sun and rock keep theirs. */
  color: string;
  label: string;
  width: number;
}

/** FREE Madeira's horizontal logo, as in the sites' header. */
export function Logo({ color, label, width }: LogoProps) {
  return (
    <Svg
      aria-label={label}
      height={(width * LOGO_SIZE.height) / LOGO_SIZE.width}
      role="img"
      viewBox={`0 0 ${LOGO_SIZE.width} ${LOGO_SIZE.height}`}
      width={width}
    >
      {LETTER_PATHS.map((d) => (
        <Path d={d} fill={color} key={d} />
      ))}
      {MARK_PIECES.map(({ d, fill }) => (
        <Path d={d} fill={fill} key={d} />
      ))}
    </Svg>
  );
}
