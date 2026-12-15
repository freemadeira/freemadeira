import ArrowUp from "lucide-react-native/icons/arrow-up";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PressableScale } from "@/components/pressable-scale";
import { useKeyboardHeight } from "@/features/messages/use-keyboard-height";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { fonts } from "@/theme/fonts";
import { HIT, ink, PAD, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  bar: {
    alignItems: "flex-end",
    backgroundColor: "rgba(15, 13, 11, 0.94)",
    borderTopColor: ink.hairline,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: PAD,
    paddingTop: 10,
  },
  box: {
    backgroundColor: ink.fill,
    borderColor: ink.hairline,
    borderRadius: radius.input + 6,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
    minHeight: HIT,
    paddingHorizontal: 16,
  },
  input: {
    color: ink.text,
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 21,
    maxHeight: 120,
    paddingVertical: 10,
  },
  send: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderRadius: HIT / 2,
    height: HIT,
    justifyContent: "center",
    width: HIT,
  },
});

/** A bit of air between the composer and the keyboard or the screen's edge. */
const AIR = 10;

/**
 * The message box, pinned under the chat: it grows to a few lines, and the
 * send button wakes up once there's something to send. The screen around
 * it makes room for the keyboard, on Android too (drawn edge to edge, the
 * window doesn't shrink).
 */
export function Composer({ onSend }: { onSend: (text: string) => void }) {
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const [text, setText] = useState("");
  const ready = text.trim().length > 0;

  const handleSend = () => {
    if (ready) {
      onSend(text.trim());
      setText("");
    }
  };

  // The screen makes room for the keyboard; under it, no safe area to keep.
  const bottom = keyboard > 0 ? AIR : insets.bottom + AIR;

  return (
    <View style={[styles.bar, { paddingBottom: bottom }]}>
      <View style={styles.box}>
        <TextInput
          accessibilityLabel={m.msg_placeholder({}, { locale })}
          cursorColor={ink.sun}
          maxLength={2000}
          multiline
          onChangeText={setText}
          placeholder={m.msg_placeholder({}, { locale })}
          placeholderTextColor={ink.faint}
          selectionColor={ink.sun}
          style={styles.input}
          value={text}
        />
      </View>
      <PressableScale
        accessibilityLabel={m.msg_send({}, { locale })}
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        haptic="light"
        onPress={handleSend}
        style={[styles.send, { opacity: ready ? 1 : 0.35 }]}
      >
        <ArrowUp color={ink.sunInk} size={20} strokeWidth={2.4} />
      </PressableScale>
    </View>
  );
}
