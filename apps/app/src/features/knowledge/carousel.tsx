import type { ReactNode } from "react";
import { ScrollView } from "react-native";

import { PAD } from "@/theme/tokens";

const GAP = 12;

interface CarouselProps {
  children: ReactNode;
  /** Each card's width, so a flick lands on the next one. */
  itemWidth: number;
}

/** Cards in a row that scrolls sideways and settles on a card's edge. */
export function Carousel({ children, itemWidth }: CarouselProps) {
  return (
    <ScrollView
      contentContainerStyle={{ gap: GAP, paddingHorizontal: PAD }}
      decelerationRate="fast"
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToAlignment="start"
      snapToInterval={itemWidth + GAP}
    >
      {children}
    </ScrollView>
  );
}
