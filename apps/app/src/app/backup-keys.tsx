import { setStringAsync } from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import KeyRound from "lucide-react-native/icons/key-round";
import LockKeyhole from "lucide-react-native/icons/lock-keyhole";
import ShieldAlert from "lucide-react-native/icons/shield-alert";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/field";
import { StackScreen } from "@/components/screen";
import { Card, Section } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { HoldToReveal } from "@/features/auth/hold-to-reveal";
import { KeyBox } from "@/features/auth/key-box";
import { fakeBech32 } from "@/features/auth/keys";
import { useLocale } from "@/hooks/use-locale";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

const MIN_PASSWORD = 8;

const styles = StyleSheet.create({
  intro: { flexDirection: "row", gap: 14 },
  introIcon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  padded: { paddingHorizontal: PAD },
  stack: { gap: 14 },
});

/**
 * Backing up keys made in the app: reveal the nsec (behind a hold, standing
 * in for biometrics) and copy it, or export it locked with a password as an
 * ncryptsec (NIP-49). Then mark it saved.
 */
export default function BackupKeysScreen() {
  const locale = useLocale();
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const account = useSession((state) => state.account);
  const markBackedUp = useSession((state) => state.markBackedUp);
  const [revealed, setRevealed] = useState(false);
  const [password, setPassword] = useState("");
  const [encrypted, setEncrypted] = useState<string | null>(null);

  if (!account || account.method !== "created") {
    return (
      <StackScreen title={m.me_backup({}, { locale })}>
        <View style={styles.padded}>
          <EmptyState
            body={m.me_backup_unavailable_body({}, { locale })}
            icon={KeyRound}
            title={m.me_backup_unavailable_title({}, { locale })}
          />
        </View>
      </StackScreen>
    );
  }

  const nsec = fakeBech32("nsec", account.profile.npub);
  const copy = (value: string, message: string) => {
    setStringAsync(value)
      .then(() => showToast(message, "success"))
      .catch(() => showToast(m.common_error_title({}, { locale }), "error"));
  };

  const handleReveal = () => {
    haptics.success();
    setRevealed(true);
  };
  const handleCopyKey = () => copy(nsec, m.me_backup_copied({}, { locale }));
  const handleExport = () => {
    haptics.success();
    setEncrypted(
      fakeBech32("ncryptsec", `${account.profile.npub}:${password}`, 152)
    );
  };
  const handleCopyEncrypted = () => {
    if (encrypted) {
      copy(encrypted, m.me_backup_copied({}, { locale }));
    }
  };
  const handleDone = () => {
    markBackedUp();
    showToast(m.me_backup_done_toast({}, { locale }), "success");
    if (next === "personal") {
      router.dismissTo("/personal");
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/personal");
    }
  };

  return (
    <StackScreen
      footer={
        <Button
          arrow
          disabled={!revealed && encrypted === null}
          label={m.me_backup_saved({}, { locale })}
          onPress={handleDone}
          size="lg"
        />
      }
      title={m.me_backup({}, { locale })}
    >
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        <Card style={styles.stack}>
          <View style={styles.intro}>
            <View style={styles.introIcon}>
              <ShieldAlert color={ink.sun} size={20} strokeWidth={1.9} />
            </View>
            <Text style={{ flex: 1 }} tone="soft" variant="callout">
              {m.me_backup_intro({}, { locale })}
            </Text>
          </View>
          {account.backedUp ? (
            <View
              style={{ alignItems: "center", flexDirection: "row", gap: 8 }}
            >
              <BadgeCheck color={ink.success} size={16} strokeWidth={2} />
              <Tag label={m.me_backup_done({}, { locale })} tone="success" />
            </View>
          ) : null}
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(1)}>
        <Section label={m.me_backup_secret({}, { locale })}>
          {revealed ? (
            <Animated.View entering={FadeIn.duration(280)}>
              <KeyBox
                copyLabel={m.common_copy({}, { locale })}
                onCopy={handleCopyKey}
                value={nsec}
              />
            </Animated.View>
          ) : (
            <HoldToReveal
              hint={m.me_backup_hidden_hint({}, { locale })}
              label={m.me_backup_hold({}, { locale })}
              onReveal={handleReveal}
            />
          )}
        </Section>
      </Animated.View>

      <Animated.View entering={enterAt(2)}>
        <Section label={m.me_backup_encrypted({}, { locale })}>
          <Card style={styles.stack}>
            <Text tone="soft" variant="callout">
              {m.me_backup_encrypted_body({}, { locale })}
            </Text>
            <Field
              autoCapitalize="none"
              autoComplete="new-password"
              hint={m.me_backup_password_hint({}, { locale })}
              label={m.me_backup_password({}, { locale })}
              onChangeText={(text) => {
                setPassword(text);
                setEncrypted(null);
              }}
              secureTextEntry
              start={<LockKeyhole color={ink.muted} size={18} />}
              value={password}
            />
            {encrypted === null ? (
              <Button
                disabled={password.length < MIN_PASSWORD}
                label={m.me_backup_export({}, { locale })}
                onPress={handleExport}
                variant="secondary"
              />
            ) : (
              <Animated.View entering={FadeIn.duration(280)}>
                <KeyBox
                  copyLabel={m.common_copy({}, { locale })}
                  onCopy={handleCopyEncrypted}
                  value={encrypted}
                />
              </Animated.View>
            )}
          </Card>
        </Section>
      </Animated.View>
    </StackScreen>
  );
}
