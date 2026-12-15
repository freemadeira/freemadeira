import type { Locale } from "@freemadeira/i18n";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import AtSign from "lucide-react-native/icons/at-sign";
import Globe from "lucide-react-native/icons/globe";
import ScrollText from "lucide-react-native/icons/scroll-text";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import Smartphone from "lucide-react-native/icons/smartphone";
import Wrench from "lucide-react-native/icons/wrench";
import { StyleSheet, View } from "react-native";

import { ListGroup, ListRow } from "@/components/list-row";
import { PressableScale } from "@/components/pressable-scale";
import { Section } from "@/components/section";
import { Text } from "@/components/text";
import { openWeb } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";
import { ink } from "@/theme/tokens";

const NPUB = "npub1etgqcj9gc6yaxttuwu9eqgs3ynt2dzaudvwnrssrn2zdt2useaasfj8n6e";

/** FREE Madeira's accounts, as the website's footer lists them. */
const SOCIALS = [
  { name: "Nostr", url: `https://njump.me/${NPUB}` },
  { name: "X", url: "https://x.com/FREEMadeiraOrg" },
  { name: "Instagram", url: "https://www.instagram.com/freemadeiraorg" },
  { name: "YouTube", url: "https://www.youtube.com/@freemadeira" },
  { name: "Telegram", url: "https://t.me/freemadeira" },
] as const;

const styles = StyleSheet.create({
  icon: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  pill: {
    backgroundColor: ink.fill,
    borderRadius: 999,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 14,
  },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginLeft: 50 },
  socials: { gap: 10, paddingBottom: 16, paddingHorizontal: 14 },
  socialsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    minHeight: 60,
  },
});

/** The website, the socials, the fine print, the version, and in development the dev menu. */
export function AboutGroup({ locale }: { locale: Locale }) {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const website =
    locale === "pt" ? "https://freemadeira.org" : "https://freemadeira.org/en";
  const handleWebsite = () => openWeb(website);
  const handleDisclaimer = () => router.push("/disclaimer");
  const handleDev = () => router.push("/dev");

  return (
    <Section label={m.me_about({}, { locale })}>
      <ListGroup>
        <ListRow
          icon={Globe}
          label={m.me_website({}, { locale })}
          onPress={handleWebsite}
          sublabel="freemadeira.org"
        />
        <View style={styles.socials}>
          <View style={styles.socialsRow}>
            <View style={styles.icon}>
              <AtSign color={ink.text} size={18} strokeWidth={1.9} />
            </View>
            <Text variant="body" weight="medium">
              {m.me_follow({}, { locale })}
            </Text>
          </View>
          <View style={styles.pills}>
            {SOCIALS.map((social) => (
              <PressableScale
                accessibilityRole="link"
                key={social.name}
                onPress={() => openWeb(social.url)}
                style={styles.pill}
              >
                <Text variant="caption" weight="medium">
                  {social.name}
                </Text>
              </PressableScale>
            ))}
          </View>
        </View>
        <ListRow
          icon={ScrollText}
          label={m.me_disclaimer({}, { locale })}
          onPress={handleDisclaimer}
        />
        <ListRow
          icon={ShieldCheck}
          label={m.me_privacy({}, { locale })}
          sublabel={m.me_privacy_hint({}, { locale })}
        />
        <ListRow
          end={
            <Text tabular tone="muted" variant="callout">
              {version}
            </Text>
          }
          icon={Smartphone}
          label={m.me_version({}, { locale })}
        />
        {__DEV__ ? (
          <ListRow
            icon={Wrench}
            label={m.me_dev_menu({}, { locale })}
            onPress={handleDev}
          />
        ) : null}
      </ListGroup>
    </Section>
  );
}
