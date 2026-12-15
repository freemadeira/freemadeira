import { useLocalSearchParams, useRouter } from "expo-router";
import Clock from "lucide-react-native/icons/clock";
import Globe from "lucide-react-native/icons/globe";
import Heart from "lucide-react-native/icons/heart";
import MapPin from "lucide-react-native/icons/map-pin";
import MapPinOff from "lucide-react-native/icons/map-pin-off";
import Navigation from "lucide-react-native/icons/navigation";
import PenLine from "lucide-react-native/icons/pen-line";
import Zap from "lucide-react-native/icons/zap";
import { useState } from "react";
import {
  Linking,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  ZoomIn,
} from "react-native-reanimated";

import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PressableScale } from "@/components/pressable-scale";
import { Card, SectionHeader } from "@/components/section";
import { Sheet, SheetTitle } from "@/components/sheet";
import { Skeleton } from "@/components/skeleton";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useBundle, useFavourite, usePlace, useReviews } from "@/data/queries";
import type { Place, Review } from "@/data/types";
import { Detail } from "@/features/home/detail";
import { directionsUrl, mapsApps } from "@/features/home/directions";
import type { MapsApp, MapsPlatform } from "@/features/home/directions";
import { Gallery } from "@/features/home/gallery";
import { Stars } from "@/features/home/stars";
import { useLocale } from "@/hooks/use-locale";
import { ago, formatNumber } from "@/lib/format";
import { haptics } from "@/lib/haptics";
import { openWeb } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSignedIn } from "@/stores/session";
import { HIT, ink, PAD, radius } from "@/theme/tokens";

const REVIEWS_SHOWN = 3;

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10 },
  block: { gap: 14, paddingHorizontal: PAD },
  favourite: {
    alignItems: "center",
    borderRadius: HIT / 2,
    height: 52,
    justifyContent: "center",
    width: 52,
  },
  maps: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  reviewHead: { alignItems: "center", flexDirection: "row", gap: 10 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
});

const PLATFORM: MapsPlatform =
  Platform.OS === "ios" || Platform.OS === "android" ? Platform.OS : "web";

function ReviewCard({ review }: { review: Review }) {
  const locale = useLocale();
  return (
    <Card padding={16} style={{ gap: 10 }}>
      <View style={styles.reviewHead}>
        <Avatar profile={review.author} size={32} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} variant="callout" weight="semibold">
            {review.author.name}
          </Text>
          <Text tone="faint" variant="caption">
            {ago(review.date, locale)}
          </Text>
        </View>
        <Stars value={review.rating} />
      </View>
      <View style={{ gap: 4 }}>
        <Text weight="semibold">{review.title}</Text>
        <Text tone="soft" variant="callout">
          {review.body}
        </Text>
      </View>
    </Card>
  );
}

function Reviews({ place }: { place: Place }) {
  const locale = useLocale();
  const { data, isPending } = useReviews(place.id);
  if (isPending) {
    return (
      <View style={{ gap: 10 }}>
        <Skeleton height={112} radius={radius.card} />
        <Skeleton height={112} radius={radius.card} />
      </View>
    );
  }
  const reviews = data ?? [];
  if (reviews.length === 0) {
    return (
      <Text tone="muted" variant="callout">
        {m.place_no_reviews({}, { locale })}
      </Text>
    );
  }
  return (
    <View style={{ gap: 10 }}>
      {reviews.slice(0, REVIEWS_SHOWN).map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </View>
  );
}

/** "Apple Maps", "Google Maps"… in the person's language where it differs. */
const appLabel = (app: MapsApp, locale: ReturnType<typeof useLocale>) => {
  switch (app) {
    case "apple": {
      return m.place_maps_apple({}, { locale });
    }
    case "google": {
      return m.place_maps_google({}, { locale });
    }
    case "osm": {
      return m.place_maps_osm({}, { locale });
    }
    default: {
      return m.place_maps_system({}, { locale });
    }
  }
};

function PlaceSheet({ place }: { place: Place }) {
  const router = useRouter();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const signedIn = useSignedIn();
  const { settings } = useBundle();
  const favourite = useFavourite(place.id);
  const [choosing, setChoosing] = useState(false);

  const rating = formatNumber(
    Math.round(place.rating.average * 10) / 10,
    locale
  );

  const askToSignIn = (action: string) => {
    showToast(m.common_sign_in_to({ action }, { locale }));
    router.push("/sign-in");
  };

  const handleDirections = () => setChoosing((open) => !open);
  const handleApp = (app: MapsApp) => () => {
    setChoosing(false);
    Linking.openURL(
      directionsUrl(app, {
        lat: place.coordinates.lat,
        lng: place.coordinates.lng,
        name: place.name,
      })
    ).catch(() => showToast(m.common_error_title({}, { locale }), "error"));
  };
  const handleReview = () => {
    if (!signedIn) {
      askToSignIn(
        m.place_sign_in_review({ points: settings.xp.review }, { locale })
      );
      return;
    }
    router.push(`/review/${place.id}`);
  };
  const handleFavourite = () => {
    if (!signedIn) {
      askToSignIn(m.place_sign_in_favourite({}, { locale }));
      return;
    }
    const pinned = favourite.toggle();
    if (pinned) {
      haptics.success();
    }
    showToast(
      pinned
        ? m.place_favourited({}, { locale })
        : m.place_unfavourited({}, { locale }),
      pinned ? "success" : "info"
    );
  };
  const handleWebsite = () => {
    if (place.website) {
      openWeb(place.website);
    }
  };

  return (
    <Sheet>
      <SheetTitle
        eyebrow={`${place.categoryLabel} · ${place.town}`}
        title={place.name}
      />
      <View style={{ gap: 22, paddingTop: 18 }}>
        {place.photos.length > 0 ? (
          <Animated.View entering={FadeIn.duration(300)} style={styles.block}>
            <Gallery
              label={place.name}
              photos={place.photos}
              width={width - PAD * 2}
            />
          </Animated.View>
        ) : null}

        <View style={styles.block}>
          <View style={[styles.tags, { alignItems: "center" }]}>
            {place.staffPick ? (
              <Tag label={m.common_staff_pick({}, { locale })} tone="sun" />
            ) : null}
            {place.rating.count > 0 ? (
              <View
                accessibilityLabel={m.place_rating({ rating }, { locale })}
                style={[styles.tags, { alignItems: "center" }]}
              >
                <Stars value={place.rating.average} />
                <Text tabular tone="muted" variant="caption">
                  {rating} ·{" "}
                  {m.place_reviews_count(
                    { count: place.rating.count },
                    { locale }
                  )}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.actions}>
            <Button
              icon={Navigation}
              label={m.place_directions({}, { locale })}
              onPress={handleDirections}
              style={{ flex: 1 }}
            />
            <Button
              icon={PenLine}
              label={m.place_review({}, { locale })}
              onPress={handleReview}
              style={{ flex: 1 }}
              variant="secondary"
            />
            <PressableScale
              accessibilityLabel={m.place_favourite({}, { locale })}
              accessibilityRole="button"
              accessibilityState={{ selected: favourite.pinned }}
              haptic="light"
              onPress={handleFavourite}
              style={[
                styles.favourite,
                {
                  backgroundColor: favourite.pinned
                    ? ink.sunSoft
                    : ink.fillStrong,
                },
              ]}
            >
              <Animated.View
                entering={ZoomIn.springify()}
                key={favourite.pinned ? "on" : "off"}
              >
                <Heart
                  color={favourite.pinned ? ink.sun : ink.text}
                  fill={favourite.pinned ? ink.sun : "transparent"}
                  size={20}
                  strokeWidth={1.9}
                />
              </Animated.View>
            </PressableScale>
          </View>

          {choosing ? (
            <Animated.View
              entering={FadeInDown.duration(220)}
              exiting={FadeOut.duration(150)}
              style={{ gap: 10 }}
            >
              <Text tone="muted" variant="caps">
                {m.place_open_in({}, { locale })}
              </Text>
              <View style={styles.maps}>
                {mapsApps(PLATFORM).map((app) => (
                  <Button
                    key={app}
                    label={appLabel(app, locale)}
                    onPress={handleApp(app)}
                    size="sm"
                    variant="secondary"
                  />
                ))}
              </View>
            </Animated.View>
          ) : null}
        </View>

        <View style={styles.block}>
          <Text tone="soft">{place.description}</Text>
        </View>

        <View style={styles.block}>
          <Card style={{ gap: 16 }}>
            <Detail icon={Zap} label={m.place_accepts({}, { locale })}>
              <View style={styles.tags}>
                {place.lightning ? (
                  <Tag label={m.place_lightning({}, { locale })} tone="sun" />
                ) : null}
                {place.onchain ? (
                  <Tag label={m.place_onchain({}, { locale })} />
                ) : null}
              </View>
            </Detail>
            <Detail icon={Clock} label={m.place_hours({}, { locale })}>
              <Text variant="callout">{place.hours}</Text>
            </Detail>
            <Detail icon={MapPin} label={m.place_address({}, { locale })}>
              <Text variant="callout">{place.address}</Text>
            </Detail>
            {place.website ? (
              <Detail icon={Globe} label={m.place_website({}, { locale })}>
                <PressableScale
                  accessibilityRole="link"
                  haptic="light"
                  onPress={handleWebsite}
                >
                  <Text
                    numberOfLines={1}
                    style={{ textDecorationLine: "underline" }}
                    variant="callout"
                  >
                    {place.website.replace(/^https?:\/\/(?:www\.)?/u, "")}
                  </Text>
                </PressableScale>
              </Detail>
            ) : null}
          </Card>
        </View>

        <View style={styles.block}>
          <SectionHeader label={m.place_reviews({}, { locale })} />
          <Reviews place={place} />
        </View>
      </View>
    </Sheet>
  );
}

/** A Bitcoin spot, as a sheet over wherever it was opened. */
export default function PlaceRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = usePlace(id);
  const locale = useLocale();
  if (!place) {
    return (
      <Sheet>
        <View style={{ padding: PAD, paddingTop: 40 }}>
          <EmptyState
            icon={MapPinOff}
            title={m.place_missing({}, { locale })}
          />
        </View>
      </Sheet>
    );
  }
  return <PlaceSheet place={place} />;
}
