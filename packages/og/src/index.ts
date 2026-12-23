import medium from "@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff?inline";
import satori from "satori";
import sharp from "sharp";

export const ogSize = { height: 630, width: 1200 };

interface OgImage {
  /** The site's logo, as SVG markup in its light-mode colours. */
  logo: string;
  /** A photo's path, or a drawing's SVG markup, shown beside the title. */
  picture?: { photo: string } | { drawing: string };
  /** The site's name, beside the logo, when the logo doesn't say it. */
  site?: string;
  title: string;
}

// The brand's colours (packages/ui/src/styles/brand.css), as hex and rgba:
// satori doesn't read oklch.
const page = "#fefdfb";
const ink = "#070405";
const surface = "#f5f3f0";
const glow = [
  "radial-gradient(circle at 4% 0%, rgba(255, 224, 120, 0.55), rgba(255, 224, 120, 0) 46%)",
  "radial-gradient(circle at 100% 100%, rgba(255, 212, 180, 0.45), rgba(255, 212, 180, 0) 48%)",
].join(", ");

const margin = 72;
const frame = { height: 486, width: 452 };

const font = Buffer.from(medium.slice(medium.indexOf(",") + 1), "base64");

type Style = Record<string, number | string>;

const node = (type: string, props: Record<string, unknown>) => ({
  props,
  type,
});
const box = (style: Style, ...children: unknown[]) =>
  node("div", { children, style: { display: "flex", ...style } });
const dataUri = (png: Buffer) =>
  `data:image/png;base64,${png.toString("base64")}`;

/** Draws SVG markup at twice its size in the image, so it stays sharp. */
async function draw(svg: string, height: number, maxWidth?: number) {
  const { data, info } = await sharp(Buffer.from(svg), { density: 288 })
    .resize({
      fit: "inside",
      height: height * 2,
      width: maxWidth && maxWidth * 2,
    })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { height: info.height / 2, src: dataUri(data), width: info.width / 2 };
}

async function framed(picture: NonNullable<OgImage["picture"]>) {
  const shape = { borderRadius: 44, ...frame };
  if ("photo" in picture) {
    const photo = await sharp(picture.photo)
      .rotate()
      .resize(frame.width * 2, frame.height * 2, { position: "attention" })
      .png()
      .toBuffer();
    return node("img", { src: dataUri(photo), style: shape, ...frame });
  }
  return box(
    {
      ...shape,
      alignItems: "center",
      backgroundColor: surface,
      backgroundImage: glow,
      justifyContent: "center",
    },
    node("img", await draw(picture.drawing, 330, 340))
  );
}

/** Sizes for longer and longer titles, up to the length each one fits. */
const besideSizes = [
  [14, 96],
  [28, 84],
  [46, 72],
  [70, 60],
] as const;
const aloneSizes = [
  [16, 128],
  [32, 112],
  [56, 92],
  [84, 76],
] as const;

function titleSize(title: string, beside: boolean) {
  const sizes = beside ? besideSizes : aloneSizes;
  const byLength = sizes.find(([length]) => title.length <= length)?.[1] ?? 50;
  // DM Sans at −4% tracking averages a little over half an em per letter: no
  // word is wider than the column.
  const longest = Math.max(...title.split(/\s+/u).map((word) => word.length));
  return Math.min(byLength, Math.floor((beside ? 540 : 1056) / longest / 0.56));
}

/**
 * A page's social image: its title under the site's logo, on the page's light
 * ground and glow, beside a picture when it has one. 1200 × 630, JPEG.
 */
export async function ogImage({
  logo,
  picture,
  site,
  title,
}: OgImage): Promise<Uint8Array<ArrayBuffer>> {
  const text = box(
    {
      flexDirection: "column",
      justifyContent: "space-between",
      width: picture ? 552 : "100%",
    },
    box(
      { alignItems: "center", gap: 20 },
      node("img", await draw(logo, 76)),
      ...(site ? [box({ fontSize: 28, letterSpacing: "-0.015em" }, site)] : [])
    ),
    box(
      {
        fontSize: titleSize(title, Boolean(picture)),
        letterSpacing: "-0.04em",
        lineHeight: 1.04,
        textWrap: "balance",
      },
      title
    )
  );
  const image = box(
    {
      backgroundColor: page,
      backgroundImage: glow,
      boxSizing: "border-box",
      color: ink,
      fontFamily: "DM Sans",
      height: "100%",
      justifyContent: "space-between",
      padding: margin,
      width: "100%",
    },
    text,
    ...(picture ? [await framed(picture)] : [])
  );
  const svg = await satori(image as Parameters<typeof satori>[0], {
    ...ogSize,
    fonts: [{ data: font, name: "DM Sans", style: "normal", weight: 500 }],
  });
  const jpeg = await sharp(Buffer.from(svg))
    .jpeg({ mozjpeg: true, quality: 86 })
    .toBuffer();
  return new Uint8Array(jpeg);
}
