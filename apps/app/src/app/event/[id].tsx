import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import CalendarClock from "lucide-react-native/icons/calendar-clock";
import CalendarPlus from "lucide-react-native/icons/calendar-plus";
import CalendarX from "lucide-react-native/icons/calendar-x";
import MapPin from "lucide-react-native/icons/map-pin";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/section";
import { Sheet, SheetTitle } from "@/components/sheet";
import { Text } from "@/components/text";
import { useEvent } from "@/data/queries";
import type { AppEvent } from "@/data/types";
import { Detail } from "@/features/home/detail";
import { useAddToCalendar } from "@/features/home/use-add-to-calendar";
import { useLocale } from "@/hooks/use-locale";
import { clock, longDate } from "@/lib/format";
import { openWeb } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";
import { PAD, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  block: { gap: 14, paddingHorizontal: PAD },
  image: { borderRadius: radius.tile, height: 180, overflow: "hidden" },
});

/** "sexta-feira, 18 de dezembro" → "Sexta-feira, 18 de dezembro" */
const capitalized = (text: string) =>
  text.charAt(0).toLocaleUpperCase() + text.slice(1);

function EventSheet({ event }: { event: AppEvent }) {
  const locale = useLocale();
  const addToCalendar = useAddToCalendar();
  const handleAdd = () => addToCalendar(event);
  const handleRsvp = () => {
    if (event.link) {
      openWeb(event.link);
    }
  };

  return (
    <Sheet
      footer={
        <>
          <Button
            icon={CalendarPlus}
            label={m.home_add_calendar({}, { locale })}
            onPress={handleAdd}
          />
          {event.link ? (
            <Button
              label={m.event_rsvp({}, { locale })}
              onPress={handleRsvp}
              variant="secondary"
            />
          ) : null}
        </>
      }
    >
      <SheetTitle eyebrow={event.kindLabel} title={event.title} />
      <View style={{ gap: 22, paddingTop: 18 }}>
        {event.image === undefined ? null : (
          <View style={styles.block}>
            <View style={styles.image}>
              <Image
                contentFit="cover"
                source={event.image}
                style={StyleSheet.absoluteFill}
                transition={200}
              />
            </View>
          </View>
        )}
        <View style={styles.block}>
          <Card style={{ gap: 16 }}>
            <Detail icon={CalendarClock} label={m.event_when({}, { locale })}>
              <Text variant="callout">
                {capitalized(longDate(event.start, locale))}
              </Text>
              <Text tabular tone="muted" variant="caption">
                {clock(event.start, locale)} – {clock(event.end, locale)}
              </Text>
            </Detail>
            <Detail icon={MapPin} label={m.event_where({}, { locale })}>
              <Text variant="callout">{event.location.name}</Text>
              <Text tone="muted" variant="caption">
                {event.location.address}
              </Text>
            </Detail>
          </Card>
        </View>
        <View style={styles.block}>
          <Text style={{ fontSize: 17, lineHeight: 24 }} weight="medium">
            {event.summary}
          </Text>
          <Text tone="soft">{event.description}</Text>
        </View>
      </View>
    </Sheet>
  );
}

/** An event, as a sheet: when, where, what, and the way to add it to a calendar. */
export default function EventRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = useEvent(id);
  const locale = useLocale();
  if (!event) {
    return (
      <Sheet>
        <View style={{ padding: PAD, paddingTop: 40 }}>
          <EmptyState
            icon={CalendarX}
            title={m.event_missing({}, { locale })}
          />
        </View>
      </Sheet>
    );
  }
  return <EventSheet event={event} />;
}
