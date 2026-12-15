import { Image } from "expo-image";
import { launchImageLibraryAsync } from "expo-image-picker";
import { useRouter } from "expo-router";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import Camera from "lucide-react-native/icons/camera";
import KeyRound from "lucide-react-native/icons/key-round";
import Pencil from "lucide-react-native/icons/pencil";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { PressableScale } from "@/components/pressable-scale";
import { Pulse } from "@/components/pulse";
import { StackScreen } from "@/components/screen";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import type { Profile } from "@/data/types";
import { fakeBech32 } from "@/features/auth/keys";
import { useLater } from "@/features/auth/use-later";
import { useLocale } from "@/hooks/use-locale";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { celebrate } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { ink, PAD } from "@/theme/tokens";

/** The keys take a moment to make: long enough to feel like something happened. */
const MAKING_MS = 1400;
const PHOTO = 104;

type Step = "backup" | "form" | "making";

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderColor: ink.background,
    borderRadius: 16,
    borderWidth: 3,
    bottom: -2,
    height: 32,
    justifyContent: "center",
    position: "absolute",
    right: -2,
    width: 32,
  },
  center: { alignItems: "center", gap: 12, paddingVertical: 32 },
  content: { gap: 24, paddingHorizontal: PAD },
  keyIcon: {
    alignItems: "center",
    backgroundColor: ink.sunSoft,
    borderRadius: 36,
    height: 72,
    justifyContent: "center",
    marginBottom: 8,
    width: 72,
  },
  photo: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderColor: ink.line,
    borderRadius: PHOTO / 2,
    borderStyle: "dashed",
    borderWidth: 1,
    height: PHOTO,
    justifyContent: "center",
    overflow: "hidden",
    width: PHOTO,
  },
  photoWrap: { alignItems: "center", gap: 10 },
  welcome: { gap: 12 },
  welcomeHead: { alignItems: "center", flexDirection: "row", gap: 10 },
});

/**
 * Create an account: a name and maybe a photo, then the keys are made on
 * the device, then the offer to back them up now or later.
 */
export default function CreateAccountScreen() {
  const locale = useLocale();
  const router = useRouter();
  const signIn = useSession((state) => state.signIn);
  const later = useLater();
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("form");
  const trimmed = name.trim();

  const pickPhoto = async () => {
    const result = await launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      mediaTypes: ["images"],
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset) {
      setPhoto(asset.uri);
    }
  };
  const handlePhoto = () => {
    pickPhoto().catch(() => null);
  };

  const handleCreate = () => {
    setStep("making");
    later(() => {
      const profile: Profile = {
        color: ink.sun,
        id: "me",
        name: trimmed,
        npub: fakeBech32("npub", `${trimmed}:${Date.now()}`),
        ...(photo ? { picture: { uri: photo } } : {}),
      };
      signIn({ backedUp: false, method: "created", profile });
      haptics.success();
      celebrate("small");
      setStep("backup");
    }, MAKING_MS);
  };

  const handleBackupNow = () =>
    router.replace({ params: { next: "personal" }, pathname: "/backup-keys" });
  const handleLater = () => router.dismissTo("/personal");

  if (step === "backup") {
    return (
      <StackScreen
        footer={
          <>
            <Button
              arrow
              label={m.auth_create_backup_now({}, { locale })}
              onPress={handleBackupNow}
              size="lg"
            />
            <Button
              label={m.auth_create_backup_later({}, { locale })}
              onPress={handleLater}
              variant="ghost"
            />
          </>
        }
        title={m.auth_create({}, { locale })}
      >
        <Animated.View
          entering={FadeInDown.duration(380)}
          style={styles.content}
        >
          <Card padding={20} style={styles.welcome}>
            <View style={styles.welcomeHead}>
              <BadgeCheck color={ink.success} size={22} strokeWidth={2} />
              <Text style={{ flex: 1 }} variant="headline" weight="semibold">
                {m.auth_create_done_title({ name: trimmed }, { locale })}
              </Text>
            </View>
            <Text variant="title" weight="bold">
              {m.auth_create_backup_title({}, { locale })}
            </Text>
            <Text tone="soft" variant="callout">
              {m.auth_create_backup_body({}, { locale })}
            </Text>
          </Card>
        </Animated.View>
      </StackScreen>
    );
  }

  const making = step === "making";
  return (
    <StackScreen
      footer={
        <Button
          arrow
          disabled={trimmed.length === 0}
          label={m.auth_create_keys({}, { locale })}
          loading={making}
          onPress={handleCreate}
          size="lg"
        />
      }
      title={m.auth_create({}, { locale })}
    >
      {making ? (
        <Animated.View entering={FadeIn.duration(260)} style={styles.content}>
          <Card style={styles.center}>
            <Pulse style={styles.keyIcon}>
              <KeyRound color={ink.sun} size={30} strokeWidth={1.8} />
            </Pulse>
            <Text variant="headline" weight="semibold">
              {m.auth_create_generating({}, { locale })}
            </Text>
            <Text
              style={{ textAlign: "center" }}
              tone="muted"
              variant="callout"
            >
              {m.auth_create_generating_body({}, { locale })}
            </Text>
          </Card>
        </Animated.View>
      ) : (
        <View style={styles.content}>
          <View style={styles.photoWrap}>
            <PressableScale
              accessibilityLabel={
                photo
                  ? m.auth_create_photo_change({}, { locale })
                  : m.auth_create_photo({}, { locale })
              }
              accessibilityRole="button"
              onPress={handlePhoto}
            >
              <View style={styles.photo}>
                {photo ? (
                  <Image
                    contentFit="cover"
                    source={{ uri: photo }}
                    style={StyleSheet.absoluteFill}
                    transition={200}
                  />
                ) : (
                  <Camera color={ink.muted} size={28} strokeWidth={1.6} />
                )}
              </View>
              {photo ? (
                <View style={styles.badge}>
                  <Pencil color={ink.sunInk} size={14} strokeWidth={2.2} />
                </View>
              ) : null}
            </PressableScale>
            <Text tone="muted" variant="caption">
              {photo
                ? m.auth_create_photo_change({}, { locale })
                : m.auth_create_photo({}, { locale })}
            </Text>
          </View>
          <Field
            autoCapitalize="words"
            autoComplete="name"
            hint={m.auth_create_name_hint({}, { locale })}
            label={m.auth_create_name({}, { locale })}
            maxLength={48}
            onChangeText={setName}
            onSubmitEditing={trimmed.length > 0 ? handleCreate : undefined}
            placeholder={m.auth_create_name_placeholder({}, { locale })}
            returnKeyType="done"
            value={name}
          />
        </View>
      )}
    </StackScreen>
  );
}
