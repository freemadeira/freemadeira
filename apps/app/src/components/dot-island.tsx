import {
  Blur,
  Canvas,
  Circle,
  Group,
  Points,
  vec,
} from "@shopify/react-native-skia";
import { useEffect } from "react";
import {
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import type { DotIslandProps } from "@/components/dot-island.types";
import { dotIslandLayout, PULSE_MS } from "@/components/dot-island.types";

/**
 * Madeira as a field of dots with its Bitcoin spots lit up, a calm stand-in
 * for a map. Staff picks breathe with a soft ring, unless Reduce Motion is on.
 */
export function DotIsland({
  dotColor,
  spotColor,
  spots,
  width,
}: DotIslandProps) {
  const calm = useReducedMotion();
  const { dotRadius, dots, height, placed, spotRadius } = dotIslandLayout(
    width,
    spots
  );
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (!calm) {
      pulse.set(
        withRepeat(
          withTiming(1, {
            duration: PULSE_MS,
            easing: Easing.out(Easing.quad),
          }),
          -1
        )
      );
    }
  }, [calm, pulse]);

  const ringRadius = useDerivedValue(
    () => spotRadius * (1.2 + pulse.get() * 2.6)
  );
  const ringOpacity = useDerivedValue(() => 0.5 * (1 - pulse.get()));
  const picks = placed.filter((spot) => spot.staffPick);

  return (
    <Canvas style={{ height, width }}>
      <Points
        color={dotColor}
        mode="points"
        points={dots.map((dot) => vec(dot.x, dot.y))}
        strokeCap="round"
        strokeWidth={dotRadius * 2}
      />
      <Group opacity={0.55}>
        <Points
          color={spotColor}
          mode="points"
          points={placed.map((spot) => vec(spot.x, spot.y))}
          strokeCap="round"
          strokeWidth={spotRadius * 4}
        />
        <Blur blur={spotRadius * 1.6} />
      </Group>
      <Points
        color={spotColor}
        mode="points"
        points={placed.map((spot) => vec(spot.x, spot.y))}
        strokeCap="round"
        strokeWidth={spotRadius * 2}
      />
      {picks.map((spot) => (
        <Circle
          color={spotColor}
          cx={spot.x}
          cy={spot.y}
          key={spot.id}
          opacity={ringOpacity}
          r={ringRadius}
          strokeWidth={1.2}
          // oxlint-disable-next-line react/style-prop-object -- Skia's paint style, not a view style
          style="stroke"
        />
      ))}
    </Canvas>
  );
}
