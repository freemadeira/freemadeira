import Flag from "lucide-react-native/icons/flag";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
import { useReport } from "@/data/queries";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { durations } from "@/theme/motion";
import { PAD } from "@/theme/tokens";

type Reason = "offensive" | "other" | "prohibited" | "scam" | "wrong";

const REASONS: readonly Reason[] = [
  "scam",
  "prohibited",
  "wrong",
  "offensive",
  "other",
];

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10 },
  card: { gap: 14 },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});

/**
 * "Report listing", quiet at the bottom of a listing; it opens into the
 * reasons and a confirm step, and the report goes to the team (NIP-56).
 */
export function ReportPanel({ listingId }: { listingId: string }) {
  const locale = useLocale();
  const report = useReport();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason | null>(null);

  const labels: Record<Reason, string> = {
    offensive: m.ts_report_offensive({}, { locale }),
    other: m.ts_report_other({}, { locale }),
    prohibited: m.ts_report_prohibited({}, { locale }),
    scam: m.ts_report_scam({}, { locale }),
    wrong: m.ts_report_wrong({}, { locale }),
  };

  const handleCancel = () => {
    setOpen(false);
    setReason(null);
  };
  const handleSend = () => {
    if (reason === null) {
      return;
    }
    report.mutate(
      { listingId, reason },
      {
        onError: () => showToast(m.common_error_body({}, { locale }), "error"),
        onSuccess: () => {
          showToast(m.ts_report_sent({}, { locale }), "success");
          handleCancel();
        },
      }
    );
  };

  if (!open) {
    return (
      <View style={{ alignItems: "center", paddingHorizontal: PAD }}>
        <Button
          haptic="selection"
          icon={Flag}
          label={m.ts_report({}, { locale })}
          onPress={() => setOpen(true)}
          size="sm"
          variant="ghost"
        />
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeIn.duration(durations.base)}
      exiting={FadeOut.duration(durations.fast)}
      style={{ paddingHorizontal: PAD }}
    >
      <Card style={styles.card}>
        <View style={{ gap: 4 }}>
          <Text variant="headline" weight="semibold">
            {m.ts_report_title({}, { locale })}
          </Text>
          <Text tone="muted" variant="caption">
            {m.ts_report_body({}, { locale })}
          </Text>
        </View>
        <View style={styles.reasons}>
          {REASONS.map((each) => (
            <Chip
              key={each}
              label={labels[each]}
              onPress={() => setReason(each)}
              selected={reason === each}
            />
          ))}
        </View>
        <View style={styles.actions}>
          <Button
            label={m.common_cancel({}, { locale })}
            onPress={handleCancel}
            size="sm"
            style={{ flex: 1 }}
            variant="secondary"
          />
          <Button
            disabled={reason === null}
            haptic="warning"
            label={m.ts_report_send({}, { locale })}
            loading={report.isPending}
            onPress={handleSend}
            size="sm"
            style={{ flex: 1 }}
            variant="danger"
          />
        </View>
      </Card>
    </Animated.View>
  );
}
