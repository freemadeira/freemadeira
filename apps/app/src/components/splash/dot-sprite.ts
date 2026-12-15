import { Skia, TileMode, vec } from "@shopify/react-native-skia";

/** The sprite's side, in pixels: room for a soft dot a few points across. */
export const DOT_SPRITE_SIZE = 16;

const FALLOFF = [
  "rgba(255, 255, 255, 1)",
  "rgba(255, 255, 255, 0.5)",
  "rgba(255, 255, 255, 0)",
];

const FALLOFF_STOPS = [0, 0.35, 1];

/** Where the dot sits on its sprite, for every grain an atlas stamps. */
export const dotSpriteRect = () =>
  Skia.XYWHRect(0, 0, DOT_SPRITE_SIZE, DOT_SPRITE_SIZE);

/**
 * One soft white dot on a clear ground, drawn once on the JS thread, for an
 * atlas to stamp and tint thousands of times. Null if Skia cannot make the
 * surface, in which case there is simply no grain.
 */
export const makeDotSprite = () => {
  const surface = Skia.Surface.Make(DOT_SPRITE_SIZE, DOT_SPRITE_SIZE);
  if (!surface) {
    return null;
  }
  const half = DOT_SPRITE_SIZE / 2;
  const paint = Skia.Paint();
  paint.setShader(
    Skia.Shader.MakeRadialGradient(
      vec(half, half),
      half,
      FALLOFF.map((color) => Skia.Color(color)),
      FALLOFF_STOPS,
      TileMode.Clamp
    )
  );
  surface.getCanvas().drawCircle(half, half, half, paint);
  surface.flush();
  return surface.makeImageSnapshot();
};
