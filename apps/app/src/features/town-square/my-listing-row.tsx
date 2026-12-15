import { useRouter } from "expo-router";
import Mail from "lucide-react-native/icons/mail";
import Pencil from "lucide-react-native/icons/pencil";
import Power from "lucide-react-native/icons/power";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useListingStatus } from "@/data/queries";
import type { Listing } from "@/data/types";
import { dayMonth, statusTag } from "@/features/town-square/labels";
import { ListingPhoto } from "@/features/town-square/listing-photo";
import { Price } from "@/features/town-square/price";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { durations } from "@/theme/motion";
import { ink, radius } from "@/theme/tokens";

const THUMB = 72;

const styles = StyleSheet.create({
  actions: {
    alignItems: "center",
    borderTopColor: ink.hairline,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    minHeight: 56,
    paddingTop: 12,
  },
  envelope: {
    alignItems: "center",
    backgroundColor: ink.fill,
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
  },
  head: { alignItems: "center", flexDirection: "row", gap: 14 },
  status: { alignItems: "center", flexDirection: "row", gap: 8 },
  text: { flex: 1, gap: 4 },
});

type Action = "activate" | "deactivate" | "delete";

/**
 * One of the person's listings: its state, the messages about it, and what
 * can be done with it. Deleting asks once more.
 */
export function MyListingRow({ listing }: { listing: Listing }) {
  const locale = useLocale();
  const router = useRouter();
  const change = useListingStatus();
  const [confirming, setConfirming] = useState(false);
  const status = statusTag(listing.status, locale);
  const inactive =
    listing.status === "deactivated" ||
    listing.status === "expired" ||
    listing.status === "rejected";

  const run = (action: Action) => {
    const done: Record<Action, () => void> = {
      activate: () => showToast(m.ts_reactivated({}, { locale }), "success"),
      deactivate: () => showToast(m.ts_deactivated({}, { locale }), "info"),
      delete: () => showToast(m.ts_deleted({}, { locale }), "info"),
    };
    change.mutate(
      { action, id: listing.id },
      {
        onError: () => showToast(m.common_error_body({}, { locale }), "error"),
        onSuccess: done[action],
      }
    );
  };
  const handleOpen = () =>
    router.push({ params: { id: listing.id }, pathname: "/listing/[id]" });
  const handleEdit = () =>
    router.push({ params: { id: listing.id }, pathname: "/listing/[id]/edit" });

  let stateAction = null;
  if (listing.status === "active") {
    stateAction = (
      <Button
        icon={Power}
        label={m.ts_action_deactivate({}, { locale })}
        loading={change.isPending}
        onPress={() => run("deactivate")}
        size="sm"
        variant="secondary"
      />
    );
  } else if (inactive) {
    stateAction = (
      <Button
        icon={RotateCcw}
        label={
          listing.status === "deactivated"
            ? m.ts_action_activate({}, { locale })
            : m.ts_action_reactivate({}, { locale })
        }
        loading={change.isPending}
        onPress={() => run("activate")}
        size="sm"
        variant="secondary"
      />
    );
  }

  return (
    <Card padding={12}>
      <PressableScale
        accessibilityRole="button"
        onPress={handleOpen}
        scaleTo={0.985}
        style={styles.head}
      >
        <ListingPhoto
          category={listing.category}
          photo={listing.photos[0]}
          radius={radius.thumb - 2}
          size={THUMB}
        />
        <View style={styles.text}>
          <Text numberOfLines={2} variant="callout" weight="semibold">
            {listing.title}
          </Text>
          <Price eur={false} sats={listing.priceSats} />
          <View style={styles.status}>
            <Tag label={status.label} tone={status.tone} />
            {listing.status === "active" && listing.activeUntil ? (
              <Text numberOfLines={1} tone="faint" variant="caption">
                {m.ts_active_until(
                  { date: dayMonth(listing.activeUntil, locale) },
                  { locale }
                )}
              </Text>
            ) : null}
          </View>
        </View>
      </PressableScale>

      {confirming ? (
        <Animated.View
          entering={FadeIn.duration(durations.base)}
          style={styles.actions}
        >
          <Text style={{ flex: 1 }} variant="callout" weight="medium">
            {m.ts_delete_confirm({}, { locale })}
          </Text>
          <Button
            haptic="selection"
            label={m.common_cancel({}, { locale })}
            onPress={() => setConfirming(false)}
            size="sm"
            variant="ghost"
          />
          <Button
            haptic="warning"
            label={m.ts_action_delete({}, { locale })}
            loading={change.isPending}
            onPress={() => run("delete")}
            size="sm"
            variant="danger"
          />
        </Animated.View>
      ) : (
        <View style={styles.actions}>
          <PressableScale
            accessibilityLabel={m.ts_mine_messages(
              { count: listing.messageCount },
              { locale }
            )}
            accessibilityRole="button"
            onPress={() => router.push("/messages")}
            style={styles.envelope}
          >
            <Mail
              color={listing.messageCount > 0 ? ink.sun : ink.muted}
              size={16}
              strokeWidth={2}
            />
            <Text tabular variant="callout" weight="semibold">
              {listing.messageCount}
            </Text>
          </PressableScale>
          <View style={{ flex: 1 }} />
          <IconButton
            icon={Pencil}
            label={m.ts_action_edit({}, { locale })}
            onPress={handleEdit}
            tone="fill"
          />
          {stateAction}
          <IconButton
            color={ink.danger}
            haptic="warning"
            icon={Trash2}
            label={m.ts_action_delete({}, { locale })}
            onPress={() => setConfirming(true)}
            tone="fill"
          />
        </View>
      )}
    </Card>
  );
}
