import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";

import { TabScreen } from "@/components/screen";
import { AboutGroup } from "@/features/personal/about-group";
import { AccountRows } from "@/features/personal/account-rows";
import { LogOut } from "@/features/personal/log-out";
import { ProfileHeader } from "@/features/personal/profile-header";
import { SettingsGroup } from "@/features/personal/settings-group";
import { SignInCard } from "@/features/personal/sign-in-card";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSession } from "@/stores/session";
import { enterAt } from "@/theme/enter";
import { PAD } from "@/theme/tokens";

const styles = StyleSheet.create({
  padded: { paddingHorizontal: PAD },
});

/**
 * Personal: signed out, the way in; signed in, the profile, XP and what the
 * person has. Settings and About for everyone.
 */
export default function PersonalTab() {
  const locale = useLocale();
  const account = useSession((state) => state.account);
  return (
    <TabScreen backdrop="personal" title={m.personal_title({}, { locale })}>
      {account ? (
        <>
          <Animated.View entering={enterAt(0)} style={styles.padded}>
            <ProfileHeader account={account} locale={locale} />
          </Animated.View>
          <Animated.View entering={enterAt(1)} style={styles.padded}>
            <AccountRows account={account} locale={locale} />
          </Animated.View>
        </>
      ) : (
        <Animated.View entering={enterAt(0)} style={styles.padded}>
          <SignInCard locale={locale} />
        </Animated.View>
      )}
      <Animated.View entering={enterAt(2)}>
        <SettingsGroup locale={locale} />
      </Animated.View>
      <Animated.View entering={enterAt(3)}>
        <AboutGroup locale={locale} />
      </Animated.View>
      {account ? (
        <Animated.View entering={enterAt(4)} style={styles.padded}>
          <LogOut account={account} locale={locale} />
        </Animated.View>
      ) : null}
    </TabScreen>
  );
}
