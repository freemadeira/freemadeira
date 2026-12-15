import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import ImagePlus from "lucide-react-native/icons/image-plus";
import KeyRound from "lucide-react-native/icons/key-round";
import MapPinOff from "lucide-react-native/icons/map-pin-off";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, ZoomIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/field";
import { IconButton } from "@/components/icon-button";
import { PressableScale } from "@/components/pressable-scale";
import { StackScreen } from "@/components/screen";
import { Text } from "@/components/text";
import { useAddReview, useBundle, usePlace } from "@/data/queries";
import type { Place } from "@/data/types";
import { pickPhoto } from "@/features/home/pick-photo";
import { Stars } from "@/features/home/stars";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { celebrate, showToast } from "@/stores/feedback";
import { useSignedIn } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { ink, PAD, radius } from "@/theme/tokens";

const styles = StyleSheet.create({
  add: {
    alignItems: "center",
    borderColor: ink.line,
    borderRadius: radius.tile,
    borderStyle: "dashed",
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    padding: 16,
  },
  block: { gap: 12, paddingHorizontal: PAD },
  photo: {
    aspectRatio: 4 / 3,
    borderRadius: radius.tile,
    overflow: "hidden",
    width: "100%",
  },
  remove: { position: "absolute", right: 10, top: 10 },
});

function ReviewForm({ place }: { place: Place }) {
  const router = useRouter();
  const locale = useLocale();
  const { settings } = useBundle();
  const add = useAddReview();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState<{ uri: string } | null>(null);

  const ready = rating > 0 && title.trim() !== "" && body.trim() !== "";

  const handlePhoto = async () => {
    const picked = await pickPhoto();
    if (picked) {
      setPhoto(picked);
    }
  };
  const handleRemove = () => setPhoto(null);
  const handlePublish = () => {
    add.mutate(
      {
        body: body.trim(),
        photo: photo ?? undefined,
        placeId: place.id,
        rating,
        title: title.trim(),
      },
      {
        onError: () => showToast(m.common_error_title({}, { locale }), "error"),
        onSuccess: ({ points }) => {
          celebrate("small");
          showToast(m.review_thanks({}, { locale }), "xp", points);
          router.back();
        },
      }
    );
  };

  return (
    <StackScreen
      eyebrow={place.name}
      footer={
        <Button
          arrow
          disabled={!ready}
          label={m.review_publish({}, { locale })}
          loading={add.isPending}
          onPress={handlePublish}
          size="lg"
        />
      }
      title={m.review_title({}, { locale })}
    >
      <Animated.View entering={enterAt(1)} style={styles.block}>
        <Text tone="muted" variant="caps">
          {m.review_rating({}, { locale })}
        </Text>
        <Stars
          labelFor={(count) => m.review_star({ count }, { locale })}
          onChange={setRating}
          size={34}
          value={rating}
        />
      </Animated.View>

      <Animated.View entering={enterAt(2)} style={styles.block}>
        <Field
          label={m.review_headline({}, { locale })}
          maxLength={80}
          onChangeText={setTitle}
          placeholder={m.review_headline_placeholder({}, { locale })}
          returnKeyType="next"
          value={title}
        />
        <Field
          label={m.review_body({}, { locale })}
          maxLength={1000}
          multiline
          onChangeText={setBody}
          placeholder={m.review_body_placeholder({}, { locale })}
          value={body}
        />
      </Animated.View>

      <Animated.View entering={enterAt(3)} style={styles.block}>
        {photo ? (
          <Animated.View
            entering={ZoomIn.duration(240)}
            exiting={FadeOut.duration(160)}
            style={styles.photo}
          >
            <Image
              contentFit="cover"
              source={photo}
              style={StyleSheet.absoluteFill}
            />
            <IconButton
              icon={X}
              label={m.review_photo_remove({}, { locale })}
              onPress={handleRemove}
              style={styles.remove}
            />
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn.duration(200)}>
            <PressableScale
              accessibilityRole="button"
              onPress={handlePhoto}
              scaleTo={0.98}
              style={styles.add}
            >
              <ImagePlus color={ink.sun} size={22} strokeWidth={1.8} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text weight="semibold">{m.review_photo({}, { locale })}</Text>
                <Text tone="sun" variant="caption">
                  {m.review_photo_hint(
                    { points: settings.xp.reviewPhoto },
                    { locale }
                  )}
                </Text>
              </View>
            </PressableScale>
          </Animated.View>
        )}
      </Animated.View>
    </StackScreen>
  );
}

/** Writing a review of a place: stars, a title, a few words, maybe a photo. */
export default function ReviewRoute() {
  const router = useRouter();
  const locale = useLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = usePlace(id);
  const signedIn = useSignedIn();
  const { settings } = useBundle();
  const handleSignIn = () => router.push("/sign-in");

  if (!place) {
    return (
      <StackScreen title={m.review_title({}, { locale })}>
        <View style={{ paddingHorizontal: PAD }}>
          <EmptyState
            icon={MapPinOff}
            title={m.place_missing({}, { locale })}
          />
        </View>
      </StackScreen>
    );
  }
  if (!signedIn) {
    return (
      <StackScreen eyebrow={place.name} title={m.review_title({}, { locale })}>
        <View style={{ paddingHorizontal: PAD }}>
          <EmptyState
            action={{
              label: m.sign_in_title({}, { locale }),
              onPress: handleSignIn,
            }}
            icon={KeyRound}
            title={m.common_sign_in_to(
              {
                action: m.place_sign_in_review(
                  { points: settings.xp.review },
                  { locale }
                ),
              },
              { locale }
            )}
          />
        </View>
      </StackScreen>
    );
  }
  return <ReviewForm place={place} />;
}
