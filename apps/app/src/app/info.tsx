import Lightbulb from "lucide-react-native/icons/lightbulb";
import Share2 from "lucide-react-native/icons/share-2";
import { Share, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Sheet, SheetTitle } from "@/components/sheet";
import { Text } from "@/components/text";
import { useFactOfTheDay } from "@/data/queries";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { ink, PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  body: { gap: 18, paddingHorizontal: PAD, paddingTop: 18 },
  rule: { backgroundColor: ink.sun, borderRadius: 2, height: 3, width: 32 },
});

/** The Bitcoin fact of the day, as a sheet: the same one all day, offline too. */
export default function Info() {
  const locale = useLocale();
  const fact = useFactOfTheDay();

  if (!fact) {
    return (
      <Sheet>
        <SheetTitle title={m.home_fact_title({}, { locale })} />
        <View style={styles.body}>
          <EmptyState icon={Lightbulb} title={m.info_empty({}, { locale })} />
        </View>
      </Sheet>
    );
  }

  const handleShare = () => {
    Share.share({
      message: `${fact.text}\n\n— ${m.app_name({}, { locale })}`,
    }).catch(() => null);
  };

  return (
    <Sheet
      footer={
        <Button
          icon={Share2}
          label={m.common_share({}, { locale })}
          onPress={handleShare}
          variant="secondary"
        />
      }
    >
      <SheetTitle
        eyebrow={m.home_fact_title({}, { locale })}
        title={m.chrome_fact({}, { locale })}
      />
      <Animated.View
        entering={FadeIn.delay(120).duration(360)}
        style={styles.body}
      >
        <View style={styles.rule} />
        <Text
          style={{ fontSize: 24, letterSpacing: -0.4, lineHeight: 32 }}
          weight="medium"
        >
          {fact.text}
        </Text>
        {fact.source ? (
          <Text tone="muted" variant="caption">
            {m.info_source({}, { locale })}: {fact.source}
          </Text>
        ) : null}
      </Animated.View>
    </Sheet>
  );
}
