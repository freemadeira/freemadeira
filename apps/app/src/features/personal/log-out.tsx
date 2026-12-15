import type { Locale } from "@freemadeira/i18n";
import { useRouter } from "expo-router";
import LogOutIcon from "lucide-react-native/icons/log-out";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";

import { Button } from "@/components/button";
import { ListGroup, ListRow } from "@/components/list-row";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import type { Account } from "@/stores/session";
import { ink } from "@/theme/tokens";

const styles = StyleSheet.create({
  block: { gap: 12 },
  heading: { alignItems: "center", flexDirection: "row", gap: 10 },
  warning: {
    borderColor: "rgba(255, 138, 122, 0.45)",
    borderWidth: 1,
    gap: 12,
  },
});

/**
 * Log out wipes the keys from the device. Keys made here and never backed
 * up get a hard warning first, with the way to back them up.
 */
export function LogOut({
  account,
  locale,
}: {
  account: Account;
  locale: Locale;
}) {
  const router = useRouter();
  const [warning, setWarning] = useState(false);
  const risky = account.method === "created" && !account.backedUp;

  const leave = () => {
    useSession.getState().signOut();
    showToast(m.me_logged_out({}, { locale }), "info");
  };
  const handleLogOut = () => {
    if (risky && !warning) {
      haptics.warning();
      setWarning(true);
      return;
    }
    leave();
  };
  const handleBackup = () => {
    setWarning(false);
    router.push("/backup-keys");
  };

  return (
    <View style={styles.block}>
      <ListGroup>
        <ListRow
          danger
          end={<View />}
          haptic={risky ? false : "light"}
          icon={LogOutIcon}
          label={m.me_log_out({}, { locale })}
          onPress={handleLogOut}
        />
      </ListGroup>
      {warning ? (
        <Animated.View
          entering={FadeInDown.duration(260)}
          exiting={FadeOut.duration(160)}
        >
          <Card style={styles.warning}>
            <View style={styles.heading}>
              <TriangleAlert color={ink.danger} size={20} strokeWidth={2} />
              <Text style={{ flex: 1 }} variant="headline" weight="semibold">
                {m.me_log_out_warning_title({}, { locale })}
              </Text>
            </View>
            <Text tone="soft" variant="callout">
              {m.me_log_out_warning_body({}, { locale })}
            </Text>
            <Button
              label={m.me_log_out_backup_first({}, { locale })}
              onPress={handleBackup}
            />
            <Button
              haptic="warning"
              label={m.me_log_out_anyway({}, { locale })}
              onPress={leave}
              variant="danger"
            />
          </Card>
        </Animated.View>
      ) : null}
    </View>
  );
}
