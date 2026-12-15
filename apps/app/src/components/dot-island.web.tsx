import Svg, { Circle } from "react-native-svg";

import type { DotIslandProps } from "@/components/dot-island.types";
import { dotIslandLayout } from "@/components/dot-island.types";

/** The dot map as SVG on the web, where Skia would mean a CanvasKit download. */
export function DotIsland({
  dotColor,
  spotColor,
  spots,
  width,
}: DotIslandProps) {
  const { dotRadius, dots, height, placed, spotRadius } = dotIslandLayout(
    width,
    spots
  );
  return (
    <Svg height={height} width={width}>
      {dots.map((dot) => (
        <Circle
          cx={dot.x}
          cy={dot.y}
          fill={dotColor}
          key={`${dot.x}-${dot.y}`}
          r={dotRadius}
        />
      ))}
      {placed.map((spot) => (
        <Circle
          cx={spot.x}
          cy={spot.y}
          fill={spotColor}
          key={spot.id}
          r={spotRadius}
        />
      ))}
    </Svg>
  );
}
