import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import arieiroClouds from "../../assets/mock/arieiro-clouds.jpg";
import arieiroPortrait from "../../assets/mock/arieiro-portrait.jpg";
import arieiroSunrise from "../../assets/mock/arieiro-sunrise.jpg";
import caboGirao from "../../assets/mock/cabo-girao.jpg";
import pontaSaoLourenco from "../../assets/mock/ponta-sao-lourenco.jpg";

/** Each area's light: a photo of the island, blurred into a warm glow. */
export const backdrops = {
  home: arieiroPortrait,
  knowledge: arieiroSunrise,
  personal: pontaSaoLourenco,
  screen: arieiroClouds,
  townSquare: caboGirao,
} as const;

export type BackdropName = keyof typeof backdrops;

const styles = StyleSheet.create({
  photo: { opacity: 0.5 },
  veil: { backgroundColor: "rgba(15, 13, 11, 0.55)" },
});

/**
 * What glass floats over: a heavily blurred photo under a dark veil, so
 * every screen has the same warm night with a different light.
 */
export function Backdrop({ name = "screen" }: { name?: BackdropName }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        blurRadius={36}
        contentFit="cover"
        source={backdrops[name]}
        style={[StyleSheet.absoluteFill, styles.photo]}
      />
      <View style={[StyleSheet.absoluteFill, styles.veil]} />
    </View>
  );
}
