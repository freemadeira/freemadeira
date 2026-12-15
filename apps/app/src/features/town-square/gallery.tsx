import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

import { Glass } from "@/components/glass";
import type { ListingCategory, Photo } from "@/data/types";
import { ListingPhoto } from "@/features/town-square/listing-photo";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { ink, radius } from "@/theme/tokens";

const DOT = 6;
const DOT_WIDE = 18;

const styles = StyleSheet.create({
  dot: { backgroundColor: ink.text, borderRadius: DOT / 2, height: DOT },
  dots: {
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 999,
    bottom: 12,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    position: "absolute",
  },
  frame: { borderRadius: radius.card, overflow: "hidden" },
});

/** A page dot that widens while its photo is in view. */
function Dot({
  index,
  offset,
  width,
}: {
  index: number;
  offset: SharedValue<number>;
  width: number;
}) {
  const animated = useAnimatedStyle(() => {
    const page = offset.get() / width;
    const near = [index - 1, index, index + 1];
    return {
      opacity: interpolate(page, near, [0.45, 1, 0.45], "clamp"),
      width: interpolate(page, near, [DOT, DOT_WIDE, DOT], "clamp"),
    };
  });
  return <Animated.View style={[styles.dot, animated]} />;
}

interface GalleryProps {
  category: ListingCategory;
  photos: readonly Photo[];
  /** The side of the square. */
  size: number;
}

/** A listing's photos, square, a page each, with dots that follow the swipe. */
export function Gallery({ category, photos, size }: GalleryProps) {
  const locale = useLocale();
  const offset = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.x);
  });

  if (photos.length === 0) {
    return (
      <ListingPhoto category={category} radius={radius.card} size={size} />
    );
  }

  return (
    <View style={[styles.frame, { height: size, width: size }]}>
      <Animated.ScrollView
        decelerationRate="fast"
        horizontal
        onScroll={onScroll}
        pagingEnabled
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
      >
        {photos.map((photo, index) => (
          <Image
            accessibilityLabel={m.ts_photo_of(
              { count: photos.length, index: index + 1 },
              { locale }
            )}
            contentFit="cover"
            // oxlint-disable-next-line react/no-array-index-key -- photos have no id but their place
            key={index}
            source={photo}
            style={{ height: size, width: size }}
            transition={200}
          />
        ))}
      </Animated.ScrollView>
      {photos.length > 1 ? (
        <Glass style={styles.dots} tone="dark">
          {photos.map((_photo, index) => (
            <Dot
              index={index}
              // oxlint-disable-next-line react/no-array-index-key -- one dot per page
              key={index}
              offset={offset}
              width={size}
            />
          ))}
        </Glass>
      ) : null}
    </View>
  );
}
