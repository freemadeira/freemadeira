import { useLocalSearchParams } from "expo-router";
import ExternalLink from "lucide-react-native/icons/external-link";
import FileText from "lucide-react-native/icons/file-text";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/section";
import { Sheet, SheetTitle } from "@/components/sheet";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useResource } from "@/data/queries";
import {
  languageTag,
  levelLabel,
  typeLabel,
} from "@/features/knowledge/labels";
import { SheetBody, TagRow } from "@/features/knowledge/sheet-parts";
import { useLocale } from "@/hooks/use-locale";
import { duration } from "@/lib/format";
import { openPdf, openWeb } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";

const isPdf = (url: string) => /\.pdf(?:$|[?#])/iu.test(url);

const styles = StyleSheet.create({
  source: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
});

/** A course or a presentation from the library, and the way to open it. */
export default function ResourceSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource(id);
  const locale = useLocale();

  if (!resource) {
    return (
      <Sheet>
        <SheetTitle title={m.kn_not_found_title({}, { locale })} />
        <SheetBody>
          <Text tone="muted">{m.kn_not_found_body({}, { locale })}</Text>
        </SheetBody>
      </Sheet>
    );
  }

  const pdf = isPdf(resource.url);
  const handleOpen = () => {
    if (pdf) {
      openPdf(resource.url);
    } else {
      openWeb(resource.url);
    }
  };
  return (
    <Sheet
      footer={
        <Button
          icon={pdf ? FileText : ExternalLink}
          label={
            pdf
              ? m.kn_resource_open_pdf({}, { locale })
              : m.kn_resource_open({}, { locale })
          }
          onPress={handleOpen}
          size="lg"
        />
      }
    >
      <SheetTitle
        eyebrow={typeLabel(resource.type, locale)}
        title={resource.title}
      />
      <SheetBody>
        <TagRow>
          <Tag label={languageTag(resource.language, locale)} />
          <Tag label={levelLabel(resource.level, locale)} tone="muted" />
          <Tag label={duration(resource.durationMinutes)} tone="muted" />
        </TagRow>
        <Text tone="soft">{resource.description}</Text>
        <Card padding={16} style={styles.source}>
          <Text tone="muted" variant="caps">
            {m.kn_resource_source({}, { locale })}
          </Text>
          <View style={{ flexShrink: 1 }}>
            <Text numberOfLines={1} weight="medium">
              {resource.source}
            </Text>
          </View>
        </Card>
      </SheetBody>
    </Sheet>
  );
}
