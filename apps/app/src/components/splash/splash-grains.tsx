import {
  Atlas,
  useColorBuffer,
  useRSXformBuffer,
} from "@shopify/react-native-skia";
import { Platform } from "react-native";
import type { SharedValue } from "react-native-reanimated";

import {
  DOT_SPRITE_SIZE,
  dotSpriteRect,
  makeDotSprite,
} from "@/components/splash/dot-sprite";
import {
  grainGlowAt,
  grainPositionAt,
  makeGrains,
} from "@/features/splash/grains.ts";
import { HEAT_RAMP, heatColor } from "@/features/splash/heat.ts";
import type { SplashStage } from "@/features/splash/stage.ts";

/** Fewer on Android, where the same count costs more frames on a mid-range phone. */
const GRAIN_COUNT = Platform.select({ android: 2000, default: 3000 });

const GRAIN_SEED = 7;

/** A dot is stamped this many times its size, so its soft edge has room to fade. */
const DOT_SPREAD = 1.6;

interface SplashGrainsProps {
  /** The splash clock, held still once the grain has handed over to the lockup. */
  grainMs: SharedValue<number>;
  stage: SplashStage;
}

/**
 * The dust, the islands it gathers into and the lockup it rises into, as one
 * atlas of tinted dots added onto each other, so dense grain burns brighter.
 * Its props never change during a run: a new render would restart the
 * per-frame buffers.
 */
export function SplashGrains({ grainMs, stage }: SplashGrainsProps) {
  const grains = makeGrains(stage, GRAIN_COUNT, GRAIN_SEED);
  const sprite = makeDotSprite();
  const spriteRect = dotSpriteRect();
  const sprites = grains.map(() => spriteRect);
  const { centre } = stage;

  const transforms = useRSXformBuffer(grains.length, (transform, index) => {
    "worklet";
    const grain = grains[index];
    if (!grain) {
      return;
    }
    const { x, y } = grainPositionAt(grain, grainMs.get(), centre);
    const scale = (grain.size * DOT_SPREAD) / DOT_SPRITE_SIZE;
    const offset = (DOT_SPRITE_SIZE * scale) / 2;
    transform.set(scale, 0, x - offset, y - offset);
  });

  const colors = useColorBuffer(grains.length, (color, index) => {
    "worklet";
    const grain = grains[index];
    if (!grain) {
      return;
    }
    const glow = grainGlowAt(grain, grainMs.get());
    const { b, g, r } = heatColor(HEAT_RAMP, glow.heat);
    color.set([r, g, b, glow.alpha]);
  });

  return (
    <Atlas
      blendMode="plus"
      colorBlendMode="modulate"
      colors={colors}
      image={sprite}
      sprites={sprites}
      transforms={transforms}
    />
  );
}
