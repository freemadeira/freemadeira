import type { Locale } from "@freemadeira/i18n";
import Bell from "lucide-react-native/icons/bell";
import Languages from "lucide-react-native/icons/languages";
import Moon from "lucide-react-native/icons/moon";
import PartyPopper from "lucide-react-native/icons/party-popper";
import Vibrate from "lucide-react-native/icons/vibrate";
import { StyleSheet, View } from "react-native";

import { ListGroup, ListRow } from "@/components/list-row";
import { Section } from "@/components/section";
import { SegmentedControl } from "@/components/segmented-control";
import type { Segment } from "@/components/segmented-control";
import { Switch } from "@/components/switch";
import { Text } from "@/components/text";
import { m } from "@/paraglide/messages.js";
import { useSettings } from "@/stores/settings";
import type { LanguageSetting } from "@/stores/settings";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  icon: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  language: { gap: 12, paddingBottom: 14, paddingHorizontal: 14 },
  languageRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    minHeight: 60,
  },
});

/** The person's settings: all on by default, in memory until storage lands. */
export function SettingsGroup({ locale }: { locale: Locale }) {
  const bitcoinDays = useSettings((state) => state.bitcoinDays);
  const buzz = useSettings((state) => state.buzz);
  const language = useSettings((state) => state.language);
  const notifications = useSettings((state) => state.notifications);
  const set = useSettings((state) => state.set);

  const languages: readonly Segment<LanguageSetting>[] = [
    { key: "system", label: m.me_language_system({}, { locale }) },
    { key: "pt", label: m.lang_name_pt({}, { locale }) },
    { key: "en", label: m.lang_name_en({}, { locale }) },
  ];

  return (
    <Section label={m.me_settings({}, { locale })}>
      <ListGroup>
        <ListRow
          end={
            <Switch
              label={m.me_bitcoin_days({}, { locale })}
              onChange={(value) => set({ bitcoinDays: value })}
              value={bitcoinDays}
            />
          }
          icon={PartyPopper}
          label={m.me_bitcoin_days({}, { locale })}
          onPress={() => set({ bitcoinDays: !bitcoinDays })}
          sublabel={m.me_bitcoin_days_hint({}, { locale })}
        />
        <ListRow
          end={
            <Switch
              label={m.me_notifications({}, { locale })}
              onChange={(value) => set({ notifications: value })}
              value={notifications}
            />
          }
          icon={Bell}
          label={m.me_notifications({}, { locale })}
          onPress={() => set({ notifications: !notifications })}
          sublabel={m.me_notifications_hint({}, { locale })}
        />
        <ListRow
          end={
            <Switch
              label={m.me_buzz({}, { locale })}
              onChange={(value) => set({ buzz: value })}
              value={buzz}
            />
          }
          icon={Vibrate}
          label={m.me_buzz({}, { locale })}
          onPress={() => set({ buzz: !buzz })}
          sublabel={m.me_buzz_hint({}, { locale })}
        />
        <ListRow
          end={
            <Text tone="muted" variant="callout">
              {m.me_appearance_dark({}, { locale })}
            </Text>
          }
          icon={Moon}
          label={m.me_appearance({}, { locale })}
          sublabel={m.me_appearance_hint({}, { locale })}
        />
        <View style={styles.language}>
          <View style={styles.languageRow}>
            <View style={styles.icon}>
              <Languages color={ink.text} size={18} strokeWidth={1.9} />
            </View>
            <Text variant="body" weight="medium">
              {m.me_language({}, { locale })}
            </Text>
          </View>
          <SegmentedControl
            onChange={(value) => set({ language: value })}
            segments={languages}
            value={language}
          />
        </View>
      </ListGroup>
    </Section>
  );
}
