import Link2 from "lucide-react-native/icons/link-2";
import Smartphone from "lucide-react-native/icons/smartphone";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Pulse } from "@/components/pulse";
import { QrCode } from "@/components/qr-code";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { mockMe } from "@/data/mock/people";
import { useFinishSignIn } from "@/features/auth/finish";
import { isBunker, nostrConnectUri } from "@/features/auth/keys";
import { useLater } from "@/features/auth/use-later";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

const RELAY = "wss://relay.freemadeira.org";
/** The fake signer answers the QR code after this long. */
const AUTO_CONNECT_MS = 5000;
/** And takes this long to connect once it does. */
const CONNECT_MS = 700;

const styles = StyleSheet.create({
  dot: { backgroundColor: ink.sun, borderRadius: 4, height: 8, width: 8 },
  or: { alignItems: "center", flexDirection: "row", gap: 12 },
  orLine: { backgroundColor: ink.hairline, flex: 1, height: 1 },
  padded: { gap: 14, paddingHorizontal: PAD },
  qr: { alignItems: "center", gap: 16, paddingVertical: 24 },
  waiting: { alignItems: "center", flexDirection: "row", gap: 10 },
});

/**
 * Sign in with a signer app (NIP-46): it scans a nostrconnect:// code, or
 * opens from here on the same phone, or the person pastes a bunker:// link.
 * Mocked: the signer answers after a few seconds, or on a valid paste.
 */
export default function RemoteSignInScreen() {
  const locale = useLocale();
  const finish = useFinishSignIn();
  const signIn = useSession((state) => state.signIn);
  const later = useLater();
  const [bunker, setBunker] = useState("");
  const [connecting, setConnecting] = useState(false);
  const started = useRef(false);
  const uri = nostrConnectUri("freemadeira-app", RELAY, "FREE Madeira");
  const pasted = bunker.trim().length > 0;
  const valid = isBunker(bunker);

  const connect = () => {
    if (started.current) {
      return;
    }
    started.current = true;
    setConnecting(true);
    later(() => {
      signIn({ backedUp: true, method: "remote", profile: mockMe });
      finish(mockMe.name);
    }, CONNECT_MS);
  };

  // The fake signer answers the code on its own, once, a few seconds in.
  const answer = useEffectEvent(connect);
  useEffect(() => {
    const timer = setTimeout(answer, AUTO_CONNECT_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleOpen = () => {
    Linking.openURL(uri).catch(() =>
      showToast(m.auth_remote_no_app({}, { locale }), "error")
    );
  };

  return (
    <StackScreen title={m.auth_remote({}, { locale })}>
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        <Text tone="soft">{m.auth_remote_intro({}, { locale })}</Text>
      </Animated.View>

      <Animated.View entering={enterAt(1)} style={styles.padded}>
        <Card style={styles.qr}>
          <QrCode size={200} value={uri} />
          <View accessibilityLiveRegion="polite" style={styles.waiting}>
            <Pulse style={styles.dot} />
            <Text tone="muted" variant="caption">
              {connecting
                ? m.auth_remote_connecting({}, { locale })
                : m.auth_remote_waiting({}, { locale })}
            </Text>
          </View>
        </Card>
        <Button
          icon={Smartphone}
          label={m.auth_remote_open({}, { locale })}
          onPress={handleOpen}
          variant="secondary"
        />
        <Text style={{ textAlign: "center" }} tone="faint" variant="caption">
          {m.auth_remote_signers({}, { locale })}
        </Text>
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={styles.padded}>
        <View style={styles.or}>
          <View style={styles.orLine} />
          <Text tone="faint" variant="caps">
            {m.common_or({}, { locale })}
          </Text>
          <View style={styles.orLine} />
        </View>
        <Field
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect={false}
          hint={
            pasted && !valid
              ? m.auth_remote_bunker_invalid({}, { locale })
              : undefined
          }
          label={m.auth_remote_bunker({}, { locale })}
          onChangeText={setBunker}
          placeholder="bunker://…"
          spellCheck={false}
          start={<Link2 color={ink.muted} size={18} />}
          value={bunker}
        />
        <Button
          disabled={!valid}
          label={m.auth_remote_connect({}, { locale })}
          loading={connecting}
          onPress={connect}
        />
      </Animated.View>
    </StackScreen>
  );
}
