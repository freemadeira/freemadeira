import { getStringAsync } from "expo-clipboard";
import ClipboardPaste from "lucide-react-native/icons/clipboard-paste";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import KeyRound from "lucide-react-native/icons/key-round";
import LockKeyhole from "lucide-react-native/icons/lock-keyhole";
import ScanLine from "lucide-react-native/icons/scan-line";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { PressableScale } from "@/components/pressable-scale";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { mockMe } from "@/data/mock/people";
import { useFinishSignIn } from "@/features/auth/finish";
import { looksLikeKey, pastedKey } from "@/features/auth/keys";
import { useLater } from "@/features/auth/use-later";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

/** Checking the key takes a beat. */
const CHECK_MS = 600;
/** The length of an nsec: past it, a key that isn't one is wrong, not unfinished. */
const NSEC_LENGTH = 63;

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10 },
  padded: { gap: 14, paddingHorizontal: PAD },
  safe: { alignItems: "flex-start", flexDirection: "row", gap: 12 },
});

/**
 * Sign in with a pasted private key: an nsec, or an ncryptsec and its
 * password. Scanning a key's QR code comes later.
 */
export default function ImportKeyScreen() {
  const locale = useLocale();
  const finish = useFinishSignIn();
  const signIn = useSession((state) => state.signIn);
  const later = useLater();
  const [key, setKey] = useState("");
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);

  const kind = pastedKey(key);
  const typed = key.trim();
  const encrypted = typed.toLowerCase().startsWith("ncryptsec");
  const wrong =
    typed.length > 0 &&
    (!looksLikeKey(typed) || (typed.length >= NSEC_LENGTH && kind === null));
  const ready =
    kind === "nsec" || (kind === "ncryptsec" && password.length > 0);

  const handlePaste = () => {
    getStringAsync()
      .then((text) => setKey(text.trim()))
      .catch(() => null);
  };
  const handleScan = () =>
    showToast(m.auth_import_scan_soon({}, { locale }), "info");
  const handleToggle = () => setShown((value) => !value);
  const handleSignIn = () => {
    setBusy(true);
    later(() => {
      signIn({ backedUp: true, method: "nsec", profile: mockMe });
      finish(mockMe.name);
    }, CHECK_MS);
  };

  return (
    <StackScreen
      footer={
        <Button
          arrow
          disabled={!ready}
          label={m.sign_in_title({}, { locale })}
          loading={busy}
          onPress={handleSignIn}
          size="lg"
        />
      }
      title={m.auth_import({}, { locale })}
    >
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        <Field
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect={false}
          end={
            <PressableScale
              accessibilityLabel={
                shown
                  ? m.auth_hide_key({}, { locale })
                  : m.auth_show_key({}, { locale })
              }
              haptic="selection"
              hitSlop={10}
              onPress={handleToggle}
            >
              {shown ? (
                <EyeOff color={ink.muted} size={18} />
              ) : (
                <Eye color={ink.muted} size={18} />
              )}
            </PressableScale>
          }
          hint={wrong ? m.auth_import_invalid({}, { locale }) : undefined}
          label={m.auth_import_label({}, { locale })}
          onChangeText={setKey}
          placeholder={m.auth_import_placeholder({}, { locale })}
          secureTextEntry={!shown}
          spellCheck={false}
          start={<KeyRound color={ink.muted} size={18} />}
          value={key}
        />
        {encrypted ? (
          <Animated.View
            entering={FadeInDown.duration(240)}
            exiting={FadeOut.duration(140)}
          >
            <Field
              autoCapitalize="none"
              autoComplete="current-password"
              hint={m.auth_import_password_hint({}, { locale })}
              label={m.auth_import_password({}, { locale })}
              onChangeText={setPassword}
              secureTextEntry
              start={<LockKeyhole color={ink.muted} size={18} />}
              value={password}
            />
          </Animated.View>
        ) : null}
        <View style={styles.actions}>
          <Button
            icon={ClipboardPaste}
            label={m.auth_import_paste({}, { locale })}
            onPress={handlePaste}
            size="sm"
            style={{ flex: 1 }}
            variant="secondary"
          />
          <Button
            icon={ScanLine}
            label={m.auth_import_scan({}, { locale })}
            onPress={handleScan}
            size="sm"
            style={{ flex: 1 }}
            variant="secondary"
          />
        </View>
      </Animated.View>

      <Animated.View entering={enterAt(1)} style={styles.padded}>
        <Card style={styles.safe}>
          <ShieldCheck color={ink.success} size={20} strokeWidth={1.9} />
          <Text style={{ flex: 1 }} tone="soft" variant="callout">
            {m.auth_import_safe({}, { locale })}
          </Text>
        </Card>
      </Animated.View>
    </StackScreen>
  );
}
