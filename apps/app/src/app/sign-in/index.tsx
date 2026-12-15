import { useLocalSearchParams, useRouter } from "expo-router";
import ClipboardPaste from "lucide-react-native/icons/clipboard-paste";
import KeyRound from "lucide-react-native/icons/key-round";
import Puzzle from "lucide-react-native/icons/puzzle";
import Smartphone from "lucide-react-native/icons/smartphone";
import { Platform, StyleSheet, View } from "react-native";

import { Sheet, SheetTitle, useSheet } from "@/components/sheet";
import { Text } from "@/components/text";
import { mockMe } from "@/data/mock/people";
import { OptionCard } from "@/features/auth/option-card";
import { SheetBody } from "@/features/knowledge/sheet-parts";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { celebrate, showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";

const styles = StyleSheet.create({
  options: { gap: 10 },
});

/** The ways in: inside the sheet, so each can slide the sheet away first. */
function SignInOptions() {
  const locale = useLocale();
  const router = useRouter();
  const { close } = useSheet();
  const { reason } = useLocalSearchParams<{ reason?: string }>();

  const handleCreate = () => close(() => router.push("/sign-in/create"));
  const handleRemote = () => close(() => router.push("/sign-in/remote"));
  const handleImport = () => close(() => router.push("/sign-in/import"));
  // NIP-07: the browser extension signs. Mocked: it says yes at once.
  const handleExtension = () => {
    useSession
      .getState()
      .signIn({ backedUp: true, method: "extension", profile: mockMe });
    showToast(m.auth_signed_in({ name: mockMe.name }, { locale }), "success");
    celebrate("small");
    close();
  };

  return (
    <>
      <SheetTitle eyebrow="Nostr" title={m.sign_in_title({}, { locale })} />
      <SheetBody>
        {reason ? (
          <Text tone="sun" variant="callout" weight="medium">
            {reason}
          </Text>
        ) : null}
        <Text tone="soft">{m.auth_intro({}, { locale })}</Text>
        <View style={styles.options}>
          <OptionCard
            body={m.auth_create_body({}, { locale })}
            icon={KeyRound}
            onPress={handleCreate}
            primary
            title={m.auth_create({}, { locale })}
          />
          <OptionCard
            body={m.auth_remote_body({}, { locale })}
            icon={Smartphone}
            onPress={handleRemote}
            title={m.auth_remote({}, { locale })}
          />
          <OptionCard
            body={m.auth_import_body({}, { locale })}
            icon={ClipboardPaste}
            onPress={handleImport}
            title={m.auth_import({}, { locale })}
          />
          {Platform.OS === "web" ? (
            <OptionCard
              body={m.auth_extension_body({}, { locale })}
              icon={Puzzle}
              onPress={handleExtension}
              title={m.auth_extension({}, { locale })}
            />
          ) : null}
        </View>
      </SheetBody>
    </>
  );
}

/**
 * Sign in (§4.7): create keys here, use a signer app, paste a key, or on
 * the web a browser extension. Opened with `?reason=` to say why.
 */
export default function SignInSheet() {
  return (
    <Sheet>
      <SignInOptions />
    </Sheet>
  );
}
