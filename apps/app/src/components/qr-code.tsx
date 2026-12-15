import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { encode } from "uqr";

import { palette } from "@/theme/colors";

const styles = StyleSheet.create({
  frame: { backgroundColor: palette.white, borderRadius: 20, padding: 14 },
});

/** One SVG path for the dark modules: a square per module, merged along each row. */
const qrPath = (data: readonly (readonly boolean[])[]) =>
  data
    .flatMap((row, y) => {
      const runs: string[] = [];
      let start = -1;
      for (let x = 0; x <= row.length; x += 1) {
        const dark = row[x] === true;
        if (dark && start === -1) {
          start = x;
        } else if (!dark && start !== -1) {
          runs.push(`M${start} ${y}h${x - start}v1h${start - x}z`);
          start = -1;
        }
      }
      return runs;
    })
    .join("");

/** A QR code on a white card, scannable by any wallet. */
export function QrCode({ size, value }: { size: number; value: string }) {
  const { path, modules } = useMemo(() => {
    const qr = encode(value, { border: 0, ecc: "M" });
    return { modules: qr.size, path: qrPath(qr.data) };
  }, [value]);
  return (
    <View
      accessibilityLabel={value}
      accessibilityRole="image"
      style={styles.frame}
    >
      <Svg height={size} viewBox={`0 0 ${modules} ${modules}`} width={size}>
        <Path d={path} fill={palette.dark} />
      </Svg>
    </View>
  );
}
