import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

import type { Photo } from "@/data/types";
import { haptics } from "@/lib/haptics";
import { ink, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  dot: { backgroundColor: ink.text, borderRadius: 3, height: 6 },
  dots: {
    alignSelf: "center",
    bottom: 12,
    flexDirection: "row",
    gap: 6,
    position: "absolute",
  },
  frame: { borderRadius: radius.tile, overflow: "hidden" },
});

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
    const at = offset.get() / width;
    const near = interpolate(Math.abs(at - index), [0, 1], [1, 0], "clamp");
    return { opacity: 0.4 + near * 0.6, width: 6 + near * 12 };
  });
  return <Animated.View style={[styles.dot, animated]} />;
}

interface GalleryProps {
  /** What a screen reader says for the photos. */
  label: string;
  photos: readonly Photo[];
  height?: number;
  width: number;
}

/** Photos to swipe through, a page each, with dots that stretch to follow. */
export function Gallery({ height = 220, label, photos, width }: GalleryProps) {
  const offset = useSharedValue(0);
  const page = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.x);
  });
  const handleSettle = (x: number) => {
    const next = Math.round(x / width);
    if (next !== page.get()) {
      page.set(next);
      haptics.selection();
    }
  };

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="image"
      style={[styles.frame, { height, width }]}
    >
      <Animated.ScrollView
        decelerationRate="fast"
        horizontal
        nestedScrollEnabled
        onMomentumScrollEnd={(event) =>
          handleSettle(event.nativeEvent.contentOffset.x)
        }
        onScroll={onScroll}
        pagingEnabled
        scrollEnabled={photos.length > 1}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
      >
        {photos.map((photo, index) => (
          <Image
            contentFit="cover"
            // oxlint-disable-next-line react/no-array-index-key -- photos have no id; the order is fixed
            key={index}
            source={photo}
            style={{ height, width }}
            transition={200}
          />
        ))}
      </Animated.ScrollView>
      {photos.length > 1 ? (
        <View pointerEvents="none" style={styles.dots}>
          {photos.map((_, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- one dot per photo, in order
            <Dot index={index} key={index} offset={offset} width={width} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
