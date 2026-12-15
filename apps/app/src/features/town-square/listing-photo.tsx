import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import type { ListingCategory, Photo } from "@/data/types";
import { CATEGORY_ICONS } from "@/features/town-square/labels";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    backgroundColor: ink.fill,
    justifyContent: "center",
    overflow: "hidden",
  },
});

interface ListingPhotoProps {
  category: ListingCategory;
  /** The category's icon stands in when there's no photo. */
  photo?: Photo;
  radius: number;
  size: number;
  style?: StyleProp<ViewStyle>;
}

/** A listing's cover, square, or its category's icon on a quiet fill. */
export function ListingPhoto({
  category,
  photo,
  radius,
  size,
  style,
}: ListingPhotoProps) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <View
      style={[
        styles.frame,
        { borderRadius: radius, height: size, width: size },
        style,
      ]}
    >
      {photo === undefined ? (
        <Icon color={ink.muted} size={size * 0.3} strokeWidth={1.4} />
      ) : (
        <Image
          contentFit="cover"
          source={photo}
          style={StyleSheet.absoluteFill}
          transition={200}
        />
      )}
    </View>
  );
}
