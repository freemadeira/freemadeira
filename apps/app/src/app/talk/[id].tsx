import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import FileText from "lucide-react-native/icons/file-text";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Sheet, SheetTitle } from "@/components/sheet";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useTalk } from "@/data/queries";
import { languageTag } from "@/features/knowledge/labels";
import { Checklist, SheetBody, TagRow } from "@/features/knowledge/sheet-parts";
import { useLocale } from "@/hooks/use-locale";
import { longDate, monthYear } from "@/lib/format";
import { openPdf } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";
import { ink, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  cover: {
    backgroundColor: ink.fill,
    borderRadius: radius.tile,
    height: 168,
    overflow: "hidden",
  },
});

/** A talk from the meetup archive: what it was about, what it teaches, its slides. */
export default function TalkSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const talk = useTalk(id);
  const locale = useLocale();

  if (!talk) {
    return (
      <Sheet>
        <SheetTitle title={m.kn_not_found_title({}, { locale })} />
        <SheetBody>
          <Text tone="muted">{m.kn_not_found_body({}, { locale })}</Text>
        </SheetBody>
      </Sheet>
    );
  }

  const handleSlides = () => openPdf(talk.slidesUrl);
  return (
    <Sheet
      footer={
        <Button
          icon={FileText}
          label={m.kn_talk_open_slides({}, { locale })}
          onPress={handleSlides}
          size="lg"
        />
      }
    >
      <SheetTitle
        eyebrow={`${m.kn_talk_eyebrow({}, { locale })} · ${monthYear(talk.date, locale)}`}
        title={talk.title}
      />
      <SheetBody>
        <TagRow>
          <Tag label={languageTag(talk.language, locale)} />
          <Text tone="muted" variant="caption">
            {longDate(talk.date, locale)}
          </Text>
          {talk.speaker ? (
            <Text tone="muted" variant="caption">
              · {m.kn_talk_by({ name: talk.speaker }, { locale })}
            </Text>
          ) : null}
        </TagRow>
        {talk.cover === undefined ? null : (
          <View style={styles.cover}>
            <Image
              contentFit="cover"
              source={talk.cover}
              style={StyleSheet.absoluteFill}
              transition={200}
            />
          </View>
        )}
        <Text tone="soft">{talk.description}</Text>
        {talk.learnings.length > 0 ? (
          <Checklist
            items={talk.learnings}
            label={m.kn_talk_learnings({}, { locale })}
          />
        ) : null}
      </SheetBody>
    </Sheet>
  );
}
