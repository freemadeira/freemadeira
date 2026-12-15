import type { Locale } from "@freemadeira/i18n";
import { useRouter } from "expo-router";
import KeyRound from "lucide-react-native/icons/key-round";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { m } from "@/paraglide/messages.js";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  actions: { gap: 10, marginTop: 6 },
  card: { borderColor: ink.sunLine, borderWidth: 1, gap: 10 },
  icon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    marginBottom: 4,
    width: 48,
  },
});

/** For someone signed out: what a Nostr account is, in one line, and the way in. */
export function SignInCard({ locale }: { locale: Locale }) {
  const router = useRouter();
  const handleCreate = () => router.push("/sign-in/create");
  const handleSignIn = () => router.push("/sign-in");
  return (
    <Card padding={20} style={styles.card}>
      <View style={styles.icon}>
        <KeyRound color={ink.sun} size={22} strokeWidth={1.9} />
      </View>
      <Text variant="headline" weight="semibold">
        {m.me_sign_in_title({}, { locale })}
      </Text>
      <Text tone="soft" variant="callout">
        {m.me_sign_in_body({}, { locale })}
      </Text>
      <View style={styles.actions}>
        <Button
          arrow
          label={m.me_create_account({}, { locale })}
          onPress={handleCreate}
        />
        <Button
          label={m.me_sign_in({}, { locale })}
          onPress={handleSignIn}
          variant="secondary"
        />
      </View>
    </Card>
  );
}
