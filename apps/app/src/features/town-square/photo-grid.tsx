import { Image } from "expo-image";
import ImagePlus from "lucide-react-native/icons/image-plus";
import X from "lucide-react-native/icons/x";
import { StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { Text } from "@/components/text";
import type { Photo } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { durations } from "@/theme/motion";
import { ink, radius } from "@/theme/tokens";

const GAP = 10;
const REMOVE = 28;

const styles = StyleSheet.create({
  add: {
    alignItems: "center",
    borderColor: ink.line,
    borderRadius: radius.thumb,
    borderStyle: "dashed",
    borderWidth: 1.5,
    gap: 6,
    justifyContent: "center",
  },
  cover: {
    backgroundColor: "rgba(15, 13, 11, 0.72)",
    borderRadius: 6,
    bottom: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    position: "absolute",
  },
  grid: { flexDirection: "row", gap: GAP },
  remove: {
    alignItems: "center",
    backgroundColor: "rgba(15, 13, 11, 0.78)",
    borderRadius: REMOVE / 2,
    height: REMOVE,
    justifyContent: "center",
    width: REMOVE,
  },
  removeWrap: { position: "absolute", right: 6, top: 6 },
  tile: { borderRadius: radius.thumb, overflow: "hidden" },
});

const layout = LinearTransition.duration(durations.base);

/** A photo in the form, with an id so it keeps its tile as others go. */
export interface PickedPhoto {
  id: string;
  photo: Photo;
}

interface PhotoGridProps {
  max: number;
  onAdd: () => void;
  onRemove: (id: string) => void;
  photos: readonly PickedPhoto[];
  /** The grid's width; tiles share it. */
  width: number;
}

/** A listing's photos as square tiles: remove one with its cross, add more on the dashed tile. */
export function PhotoGrid({
  max,
  onAdd,
  onRemove,
  photos,
  width,
}: PhotoGridProps) {
  const locale = useLocale();
  const size = (width - GAP * (max - 1)) / max;
  return (
    <View style={styles.grid}>
      {photos.map(({ id, photo }, index) => (
        <Animated.View
          entering={FadeIn.duration(durations.slow)}
          exiting={FadeOut.duration(durations.fast)}
          key={id}
          layout={layout}
          style={[styles.tile, { height: size, width: size }]}
        >
          <Image
            contentFit="cover"
            source={photo}
            style={StyleSheet.absoluteFill}
          />
          {index === 0 ? (
            <View style={styles.cover}>
              <Text variant="capsSmall">{m.ts_cover({}, { locale })}</Text>
            </View>
          ) : null}
          <PressableScale
            accessibilityLabel={m.ts_form_remove_photo({}, { locale })}
            accessibilityRole="button"
            haptic="light"
            hitSlop={8}
            onPress={() => onRemove(id)}
            style={styles.removeWrap}
          >
            <View style={styles.remove}>
              <X color={ink.text} size={15} strokeWidth={2.4} />
            </View>
          </PressableScale>
        </Animated.View>
      ))}
      {photos.length < max ? (
        <Animated.View layout={layout}>
          <PressableScale
            accessibilityLabel={m.ts_form_add_photo({}, { locale })}
            accessibilityRole="button"
            onPress={onAdd}
            style={[styles.add, { height: size, width: size }]}
          >
            <ImagePlus color={ink.sun} size={24} strokeWidth={1.8} />
            <Text tone="muted" variant="caption">
              {m.ts_form_add_photo({}, { locale })}
            </Text>
          </PressableScale>
        </Animated.View>
      ) : null}
    </View>
  );
}
