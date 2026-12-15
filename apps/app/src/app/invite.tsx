import { setStringAsync } from "expo-clipboard";
import { useRouter } from "expo-router";
import Copy from "lucide-react-native/icons/copy";
import Share2 from "lucide-react-native/icons/share-2";
import UserPlus from "lucide-react-native/icons/user-plus";
import { Share, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { QrCode } from "@/components/qr-code";
import { StackScreen } from "@/components/screen";
import { Card, Section } from "@/components/section";
import { Text } from "@/components/text";
import { useBundle } from "@/data/queries";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  hero: { borderColor: ink.sunLine, borderWidth: 1, gap: 10 },
  link: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  padded: { paddingHorizontal: PAD },
  qr: { alignItems: "center", gap: 14, paddingVertical: 24 },
  step: { alignItems: "flex-start", flexDirection: "row", gap: 14 },
  stepNumber: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderRadius: 13,
    height: 26,
    justifyContent: "center",
    width: 26,
  },
  steps: { gap: 16 },
});

/**
 * Invite a friend: a link of one's own to share or show as a QR code. The
 * XP comes once the friend has an account and has done a first thing.
 */
export default function InviteScreen() {
  const locale = useLocale();
  const router = useRouter();
  const account = useSession((state) => state.account);
  const { settings } = useBundle();
  const points = settings.xp.invite;
  const handleSignIn = () => router.push("/sign-in");

  if (!account) {
    return (
      <StackScreen title={m.me_invite({}, { locale })}>
        <View style={styles.padded}>
          <EmptyState
            action={{
              label: m.sign_in_title({}, { locale }),
              onPress: handleSignIn,
            }}
            body={m.me_invite_signed_out({}, { locale })}
            icon={UserPlus}
            title={m.me_invite_headline({}, { locale })}
          />
        </View>
      </StackScreen>
    );
  }

  const url = `https://app.freemadeira.org/invite/${account.profile.npub.slice(5, 15)}`;
  const steps = [
    m.me_invite_step_share({}, { locale }),
    m.me_invite_step_join({}, { locale }),
    m.me_invite_step_act({}, { locale }),
  ];

  const handleCopy = () => {
    setStringAsync(url)
      .then(() => showToast(m.me_invite_link_copied({}, { locale }), "success"))
      .catch(() => showToast(m.common_error_title({}, { locale }), "error"));
  };
  const handleShare = () => {
    Share.share({ message: m.me_invite_message({ url }, { locale }) }).catch(
      handleCopy
    );
  };

  return (
    <StackScreen
      footer={
        <Button
          icon={Share2}
          label={m.me_invite_share({}, { locale })}
          onPress={handleShare}
          size="lg"
        />
      }
      title={m.me_invite({}, { locale })}
    >
      <Animated.View entering={enterAt(0)} style={styles.padded}>
        <Card padding={20} style={styles.hero}>
          <Text tabular tone="sun" variant="display" weight="bold">
            {m.common_xp_earned({ points }, { locale })}
          </Text>
          <Text variant="headline" weight="semibold">
            {m.me_invite_headline({}, { locale })}
          </Text>
          <Text tone="soft" variant="callout">
            {m.me_invite_body({ points }, { locale })}
          </Text>
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(1)} style={styles.padded}>
        <Card padding={14} style={styles.link}>
          <Text
            numberOfLines={1}
            style={{ flex: 1 }}
            tone="soft"
            variant="caption"
          >
            {url}
          </Text>
          <Button
            icon={Copy}
            label={m.common_copy({}, { locale })}
            onPress={handleCopy}
            size="sm"
            variant="secondary"
          />
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={styles.padded}>
        <Card style={styles.qr}>
          <QrCode size={168} value={url} />
          <Text tone="muted" variant="caption">
            {m.me_invite_scan({}, { locale })}
          </Text>
        </Card>
      </Animated.View>

      <Animated.View entering={enterAt(3)}>
        <Section label={m.me_invite_how({}, { locale })}>
          <Card style={styles.steps}>
            {steps.map((step, index) => (
              <View key={step} style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text
                    style={{ color: ink.sunInk, fontSize: 13 }}
                    tabular
                    weight="bold"
                  >
                    {index + 1}
                  </Text>
                </View>
                <Text style={{ flex: 1, marginTop: 2 }} variant="callout">
                  {step}
                </Text>
              </View>
            ))}
          </Card>
        </Section>
      </Animated.View>
    </StackScreen>
  );
}
