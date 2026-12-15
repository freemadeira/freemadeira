import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/text";
import type { Profile } from "@/data/types";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});

/** "Ana Freitas" → "AF" */
export const initials = (name: string) =>
  name
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

/** A person's picture, or their initials on their colour. */
export function Avatar({
  profile,
  size = 40,
}: {
  profile: Profile;
  size?: number;
}) {
  return (
    <View
      accessibilityLabel={profile.name}
      style={[
        styles.avatar,
        {
          backgroundColor: profile.color,
          borderRadius: size / 2,
          height: size,
          width: size,
        },
      ]}
    >
      {profile.picture ? (
        <Image source={profile.picture} style={StyleSheet.absoluteFill} />
      ) : (
        <Text
          style={{
            color: ink.sunInk,
            fontSize: size * 0.38,
            lineHeight: size * 0.46,
          }}
          weight="semibold"
        >
          {initials(profile.name)}
        </Text>
      )}
    </View>
  );
}
