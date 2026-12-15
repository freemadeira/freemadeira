import { defaultLocale } from "@freemadeira/i18n";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter, useScrollToTop } from "expo-router";
import Bell from "lucide-react-native/icons/bell";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Info from "lucide-react-native/icons/info";
import Layers from "lucide-react-native/icons/layers";
import LocateFixed from "lucide-react-native/icons/locate-fixed";
import Store from "lucide-react-native/icons/store";
import Zap from "lucide-react-native/icons/zap";
import { useRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import type { LayoutChangeEvent } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Backdrop, backdrops } from "@/components/backdrop";
import { Button } from "@/components/button";
import { DotIsland } from "@/components/dot-island";
import { EmptyState } from "@/components/empty-state";
import { Glass } from "@/components/glass";
import { IconButton } from "@/components/icon-button";
import { Logo } from "@/components/logo";
import { PlaceRow } from "@/components/place-row";
import { PressableScale } from "@/components/pressable-scale";
import { LiveDot } from "@/components/pulse";
import { TAB_BAR_SPACE } from "@/components/screen";
import { Card, SectionHeader } from "@/components/section";
import { Text } from "@/components/text";
import {
  useBundle,
  useFactOfTheDay,
  useUnreadNotifications,
} from "@/data/queries";
import type { AppEvent, Place } from "@/data/types";
import { EVENT_CARD_WIDTH, EventCard } from "@/features/home/event-card";
import { FUNCHAL_COORDINATES, placeSpots } from "@/features/home/spots";
import { StatTile } from "@/features/home/stat-tile";
import { useAddToCalendar } from "@/features/home/use-add-to-calendar";
import { useLocale } from "@/hooks/use-locale";
import { useScrollChrome } from "@/hooks/use-scroll-chrome";
import { m } from "@/paraglide/messages.js";
import { enterAt } from "@/theme/enter";
import { HIT, ink, PAD, radius } from "@/theme/tokens";

/** Featured spots shown on Home; "See all" opens the map. */
const FEATURED_MAX = 4;
const CARD_GAP = 12;

const styles = StyleSheet.create({
  cross: {
    alignItems: "center",
    gap: 10,
    left: 0,
    position: "absolute",
    right: 0,
  },
  crossH: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    height: 1,
    left: 0,
    position: "absolute",
    right: 0,
    top: 14.5,
  },
  crossV: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    bottom: 0,
    left: 14.5,
    position: "absolute",
    top: 0,
    width: 1,
  },
  heroText: {
    bottom: 0,
    gap: 14,
    left: 0,
    padding: PAD,
    position: "absolute",
    right: 0,
  },
  live: {
    alignItems: "center",
    borderRadius: HIT / 2,
    flexDirection: "row",
    gap: 8,
    height: HIT,
    overflow: "hidden",
    paddingHorizontal: 14,
  },
  mapTool: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: HIT / 2,
    height: HIT,
    justifyContent: "center",
    width: HIT,
  },
  mapTools: {
    bottom: 18,
    flexDirection: "row",
    gap: 8,
    left: 18,
    position: "absolute",
  },
  row: { alignItems: "center", flexDirection: "row" },
  section: { gap: 14, paddingHorizontal: PAD },
  spread: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  top: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    left: PAD,
    position: "absolute",
    right: PAD,
  },
});

/** The web build's <head>, rendered at build time in the default locale. */
export function generateMetadata() {
  const locale = defaultLocale;
  return {
    description: m.app_description({}, { locale }),
    title: m.app_name({}, { locale }),
  };
}

/** The summit's crosshair and its name, fading as the page scrolls. */
function Summit({ label, top }: { label: string; top: number }) {
  return (
    <View pointerEvents="none" style={[styles.cross, { top }]}>
      <View style={{ height: 30, width: 30 }}>
        <View style={styles.crossH} />
        <View style={styles.crossV} />
      </View>
      <Text
        style={{ color: "rgba(255, 255, 255, 0.85)", fontSize: 10 }}
        variant="caps"
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * Home, "Expedição": the island first. A full-bleed photo of the summit at
 * sunrise with a crosshair on the peak, the one thing to do (open the map),
 * then glass cards over a blurred copy of the same light: the numbers, the
 * dot map, featured spots, events, the fact of the day and a way to help.
 */
export default function Home() {
  const router = useRouter();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const { onScroll, scrollY } = useScrollChrome();
  const ref = useRef<Animated.ScrollView>(null);
  useScrollToTop(ref);
  const eventsY = useRef(0);

  const bundle = useBundle();
  const fact = useFactOfTheDay();
  const unread = useUnreadNotifications();
  const addToCalendar = useAddToCalendar();

  const heroHeight = Math.min(Math.max(height * 0.8, 560), 760);
  const featured = bundle.featured
    .map((id) => bundle.places.find((place) => place.id === id))
    .filter((place): place is Place => place !== undefined)
    .slice(0, FEATURED_MAX);
  const spots = placeSpots(bundle.places);
  const staffPick = m.common_staff_pick({}, { locale });

  const heroStyle = useAnimatedStyle(() => {
    const y = scrollY.get();
    return {
      transform: [
        { translateY: y < 0 ? y / 2 : y * 0.45 },
        { scale: y < 0 ? 1 + -y / heroHeight : 1 },
      ],
    };
  });
  const summitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, 160], [1, 0], "clamp"),
    transform: [{ translateY: scrollY.get() * 0.25 }],
  }));

  const handleEvents = () => {
    ref.current?.scrollTo({ animated: true, y: eventsY.current - 12 });
  };

  const handleOpenMap = () => router.push("/map");
  const handleListings = () => router.navigate("/town-square");
  const handleNews = () => router.navigate("/knowledge");
  const handleEventsLayout = (event: LayoutChangeEvent) => {
    eventsY.current = event.nativeEvent.layout.y;
  };
  const handleDonate = () => router.push("/donate");
  const handleBell = () => router.push("/notifications");
  const handleInfo = () => router.push("/info");
  const handleSeeAll = () => router.push("/map");
  const handleEvent = (event: AppEvent) => () =>
    router.push(`/event/${event.id}`);
  const handleAdd = (event: AppEvent) => () => addToCalendar(event);
  const handlePlace = (place: Place) => () => router.push(`/place/${place.id}`);

  return (
    <View style={{ backgroundColor: ink.background, flex: 1 }}>
      <Backdrop name="home" />
      <Animated.ScrollView
        contentContainerStyle={{
          gap: 30,
          paddingBottom: insets.bottom + TAB_BAR_SPACE,
        }}
        onScroll={onScroll}
        ref={ref}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: heroHeight, overflow: "hidden" }}>
          <Animated.View style={[StyleSheet.absoluteFill, heroStyle]}>
            <Image
              contentFit="cover"
              source={backdrops.home}
              style={StyleSheet.absoluteFill}
              transition={300}
            />
          </Animated.View>
          <LinearGradient
            colors={["rgba(0, 0, 0, 0.45)", "transparent"]}
            style={{ height: 180 }}
          />
          <LinearGradient
            colors={["transparent", "rgba(15, 13, 11, 0.55)", ink.background]}
            locations={[0, 0.45, 1]}
            style={{
              bottom: 0,
              height: heroHeight * 0.62,
              left: 0,
              position: "absolute",
              right: 0,
            }}
          />

          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { top: heroHeight * 0.26 },
              summitStyle,
            ]}
          >
            <Summit label={m.home_summit({}, { locale })} top={0} />
          </Animated.View>

          <Animated.View
            entering={enterAt(0)}
            style={[styles.top, { top: insets.top + 10 }]}
          >
            <Logo
              color={ink.text}
              label={m.app_name({}, { locale })}
              width={92}
            />
            <View style={[styles.row, { gap: 8 }]}>
              <PressableScale
                accessibilityRole="button"
                haptic="selection"
                onPress={handleOpenMap}
              >
                <Glass style={styles.live} tone="dark">
                  <LiveDot />
                  <Text tabular variant="caps">
                    {m.home_live({ count: bundle.stats.spots }, { locale })}
                  </Text>
                </Glass>
              </PressableScale>
              <IconButton
                badge={unread > 0}
                icon={Bell}
                label={m.chrome_notifications({}, { locale })}
                onPress={handleBell}
              />
            </View>
          </Animated.View>

          <Animated.View entering={enterAt(2)} style={styles.heroText}>
            <Text tone="muted" variant="caps">
              {m.home_eyebrow({}, { locale })}
            </Text>
            <Text
              accessibilityRole="header"
              variant="display"
              weight="semibold"
            >
              {m.home_hero_title({}, { locale })}
            </Text>
            <Text tone="soft">{m.home_hero_body({}, { locale })}</Text>
            <Button
              arrow
              label={m.home_open_map({}, { locale })}
              onPress={handleOpenMap}
              size="lg"
              style={{ marginTop: 6 }}
            />
            <View style={styles.spread}>
              <PressableScale
                accessibilityRole="link"
                hitSlop={10}
                onPress={handleDonate}
              >
                <Text
                  style={{ textDecorationLine: "underline" }}
                  tone="muted"
                  variant="caption"
                >
                  {m.home_support({}, { locale })}
                </Text>
              </PressableScale>
              <Text style={{ fontSize: 10 }} tone="muted" variant="caps">
                {FUNCHAL_COORDINATES}
              </Text>
            </View>
          </Animated.View>
        </View>

        <Animated.View
          entering={enterAt(3)}
          style={[styles.section, { flexDirection: "row", gap: 8 }]}
        >
          <StatTile
            delay={500}
            label={m.home_stat_spots({}, { locale })}
            onPress={handleOpenMap}
            value={bundle.stats.spots}
          />
          <StatTile
            delay={590}
            label={m.home_stat_listings({}, { locale })}
            onPress={handleListings}
            value={bundle.stats.listings}
          />
          <StatTile
            delay={680}
            label={m.home_stat_events({}, { locale })}
            onPress={handleEvents}
            value={bundle.stats.events}
          />
          <StatTile
            delay={770}
            label={m.home_stat_news({}, { locale })}
            onPress={handleNews}
            value={bundle.stats.news}
          />
        </Animated.View>

        <Animated.View entering={enterAt(4)} style={styles.section}>
          <PressableScale
            accessibilityLabel={m.home_open_map({}, { locale })}
            accessibilityRole="button"
            onPress={handleOpenMap}
            scaleTo={0.985}
          >
            <Card style={{ gap: 14 }}>
              <View style={styles.spread}>
                <Text tone="muted" variant="caps">
                  {m.home_map_title({}, { locale })}
                </Text>
                <Text style={{ fontSize: 10 }} tone="muted" variant="caps">
                  {FUNCHAL_COORDINATES}
                </Text>
              </View>
              <DotIsland
                dotColor="rgba(255, 255, 255, 0.2)"
                spotColor={ink.sun}
                spots={spots}
                width={width - PAD * 2 - 36}
              />
              <View pointerEvents="none" style={styles.mapTools}>
                <View style={styles.mapTool}>
                  <Layers color={ink.text} size={18} strokeWidth={1.9} />
                </View>
                <View style={styles.mapTool}>
                  <LocateFixed color={ink.text} size={18} strokeWidth={1.9} />
                </View>
              </View>
            </Card>
          </PressableScale>
        </Animated.View>

        <Animated.View entering={enterAt(5)} style={styles.section}>
          <SectionHeader
            action={
              featured.length > 0
                ? {
                    label: m.common_see_all({}, { locale }),
                    onPress: handleSeeAll,
                  }
                : undefined
            }
            label={m.home_featured_title({}, { locale })}
          />
          {featured.length > 0 ? (
            featured.map((place) => (
              <PlaceRow
                key={place.id}
                onPress={handlePlace(place)}
                place={place}
                staffPickLabel={staffPick}
              />
            ))
          ) : (
            <EmptyState
              icon={Store}
              title={m.home_featured_empty({}, { locale })}
            />
          )}
        </Animated.View>

        <Animated.View
          entering={enterAt(6)}
          onLayout={handleEventsLayout}
          style={{ gap: 14 }}
        >
          <SectionHeader label={m.home_events_title({}, { locale })} padded />
          {bundle.events.length > 0 ? (
            <ScrollView
              contentContainerStyle={{ gap: CARD_GAP, paddingHorizontal: PAD }}
              decelerationRate="fast"
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={EVENT_CARD_WIDTH + CARD_GAP}
            >
              {bundle.events.map((event) => (
                <EventCard
                  event={event}
                  key={event.id}
                  onAdd={handleAdd(event)}
                  onPress={handleEvent(event)}
                />
              ))}
            </ScrollView>
          ) : (
            <View style={{ paddingHorizontal: PAD }}>
              <EmptyState
                body={m.home_events_empty_body({}, { locale })}
                icon={CalendarDays}
                title={m.home_events_empty({}, { locale })}
              />
            </View>
          )}
        </Animated.View>

        {fact ? (
          <Animated.View entering={enterAt(7)} style={styles.section}>
            <PressableScale
              accessibilityRole="button"
              onPress={handleInfo}
              scaleTo={0.985}
            >
              <Card padding={20} style={{ gap: 8 }}>
                <View style={styles.spread}>
                  <Text tone="muted" variant="caps">
                    {m.home_fact_title({}, { locale })}
                  </Text>
                  <IconButton
                    icon={Info}
                    label={m.chrome_fact({}, { locale })}
                    onPress={handleInfo}
                    tone="fill"
                  />
                </View>
                <Text style={{ fontSize: 18, lineHeight: 25 }} weight="medium">
                  {fact.text}
                </Text>
              </Card>
            </PressableScale>
          </Animated.View>
        ) : null}

        <Animated.View entering={enterAt(8)} style={styles.section}>
          <Card padding={20} style={{ gap: 16 }}>
            <View style={[styles.row, { gap: 12 }]}>
              <View
                style={{
                  alignItems: "center",
                  backgroundColor: ink.sunSoft,
                  borderRadius: radius.thumb,
                  height: HIT,
                  justifyContent: "center",
                  width: HIT,
                }}
              >
                <Zap color={ink.sun} fill={ink.sun} size={18} />
              </View>
              <Text style={{ flex: 1 }} variant="headline" weight="semibold">
                {m.home_support({}, { locale })}
              </Text>
            </View>
            <Text tone="soft" variant="callout">
              {m.home_donate_body({}, { locale })}
            </Text>
            <Button
              icon={Zap}
              label={m.home_donate_action({}, { locale })}
              onPress={handleDonate}
              variant="secondary"
            />
          </Card>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}
