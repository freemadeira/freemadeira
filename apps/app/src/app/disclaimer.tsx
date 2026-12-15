import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { DISCLAIMER } from "@/features/town-square/disclaimer-copy";
import {
  DisclaimerPoints,
  acceptDisclaimer,
} from "@/features/town-square/disclaimer-gate";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSettings } from "@/stores/settings";
import { PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  section: { gap: 6 },
  sections: { gap: 20 },
});

/**
 * Town Square's rules in full: shown from the gate on the first visit, and
 * again from Personal.
 */
export default function DisclaimerScreen() {
  const locale = useLocale();
  const router = useRouter();
  const accepted = useSettings((state) => state.disclaimerAccepted);
  const copy = DISCLAIMER[locale];

  const handleAccept = () => {
    acceptDisclaimer();
    router.back();
  };

  return (
    <StackScreen
      eyebrow={m.tab_town_square({}, { locale })}
      footer={
        accepted ? (
          <Button
            label={m.common_done({}, { locale })}
            onPress={() => router.back()}
            variant="secondary"
          />
        ) : (
          <Button
            arrow
            haptic={false}
            label={m.ts_gate_accept({}, { locale })}
            onPress={handleAccept}
          />
        )
      }
      title={copy.title}
    >
      <View style={{ gap: 14, paddingHorizontal: PAD }}>
        {accepted ? (
          <Tag
            label={m.ts_disclaimer_accepted({}, { locale })}
            tone="success"
          />
        ) : null}
        <Text tone="soft" variant="body">
          {copy.intro}
        </Text>
      </View>
      <View style={{ paddingHorizontal: PAD }}>
        <Card padding={20} style={{ gap: 18 }}>
          <DisclaimerPoints />
        </Card>
      </View>
      <View style={[styles.sections, { paddingHorizontal: PAD }]}>
        {copy.sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text variant="headline" weight="semibold">
              {section.title}
            </Text>
            <Text tone="soft" variant="callout">
              {section.body}
            </Text>
          </View>
        ))}
      </View>
    </StackScreen>
  );
}
