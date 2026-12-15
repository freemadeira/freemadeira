import Star from "lucide-react-native/icons/star";
import { View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { PressableScale } from "@/components/pressable-scale";
import { ink } from "@/theme/tokens";

const COUNT = 5;
const STARS = Array.from({ length: COUNT }, (_, index) => index + 1);

interface StarsProps {
  /** A label for each star when they're buttons: "3 out of 5". */
  labelFor?: (count: number) => string;
  /** Makes the stars buttons. */
  onChange?: (value: number) => void;
  size?: number;
  value: number;
}

/**
 * A rating in sun-yellow stars. With `onChange` they're buttons: a tick of
 * feedback on each, and the chosen ones pop in.
 */
export function Stars({ labelFor, onChange, size = 14, value }: StarsProps) {
  const rounded = Math.round(value);
  return (
    <View
      accessibilityRole={onChange ? "radiogroup" : "image"}
      style={{ flexDirection: "row", gap: onChange ? 10 : 2 }}
    >
      {STARS.map((count) => {
        const on = count <= rounded;
        const star = (
          <Star
            color={on ? ink.sun : ink.faint}
            fill={on ? ink.sun : "transparent"}
            size={size}
            strokeWidth={1.6}
          />
        );
        if (!onChange) {
          return <View key={count}>{star}</View>;
        }
        const handlePress = () => onChange(count);
        return (
          <PressableScale
            accessibilityLabel={labelFor?.(count)}
            accessibilityRole="radio"
            accessibilityState={{ checked: count === rounded }}
            haptic="selection"
            hitSlop={6}
            key={count}
            onPress={handlePress}
            scaleTo={0.85}
          >
            {on ? (
              <Animated.View entering={ZoomIn.springify().delay(count * 30)}>
                {star}
              </Animated.View>
            ) : (
              star
            )}
          </PressableScale>
        );
      })}
    </View>
  );
}
