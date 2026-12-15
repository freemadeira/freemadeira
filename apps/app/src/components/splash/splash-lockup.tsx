import { Blur, Group, Path, Skia } from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";

import { LETTER_PATHS, MARK_PIECES } from "@/features/brand/paths.ts";
import { splashColors } from "@/features/splash/colors";
import type { Placement } from "@/features/splash/stage.ts";

/** How far the glow spreads, in points. */
const GLOW_BLUR = 12;

const pathOf = (d: string) => Skia.Path.MakeFromSVGString(d);

interface SplashLockupProps {
  glow: SharedValue<number>;
  /** Opacity of the crisp lockup. */
  lockup: SharedValue<number>;
  placement: Placement;
}

/**
 * The logo, crisp, over a soft sun glow behind the mark: what
 * the grain hands over to. The glow lights the rock from behind, so its dark
 * silhouette still reads on the night.
 */
export function SplashLockup({ glow, lockup, placement }: SplashLockupProps) {
  const glowPath = pathOf(MARK_PIECES.map((piece) => piece.d).join(""));
  return (
    <Group
      transform={[
        { translateX: placement.left },
        { translateY: placement.top },
        { scale: placement.scale },
      ]}
    >
      {glowPath ? (
        <Path color={splashColors.glow} opacity={glow} path={glowPath}>
          <Blur blur={GLOW_BLUR / placement.scale} />
        </Path>
      ) : null}
      <Group opacity={lockup}>
        {LETTER_PATHS.map((d) => {
          const path = pathOf(d);
          return path ? (
            <Path color={splashColors.letters} key={d} path={path} />
          ) : null;
        })}
        {MARK_PIECES.map(({ d, fill }) => {
          const path = pathOf(d);
          return path ? <Path color={fill} key={d} path={path} /> : null;
        })}
      </Group>
    </Group>
  );
}
