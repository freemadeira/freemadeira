import { setStringAsync } from "expo-clipboard";
import Check from "lucide-react-native/icons/check";
import Copy from "lucide-react-native/icons/copy";
import ExternalLink from "lucide-react-native/icons/external-link";
import Wallet from "lucide-react-native/icons/wallet";
import Zap from "lucide-react-native/icons/zap";
import { useEffect, useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { Chip } from "@/components/chip";
import { Field } from "@/components/field";
import { IconButton } from "@/components/icon-button";
import { LiveDot } from "@/components/pulse";
import { QrCode } from "@/components/qr-code";
import { Card } from "@/components/section";
import { Sheet, SheetTitle, useSheet } from "@/components/sheet";
import { Text } from "@/components/text";
import {
  useBundle,
  useDonationInvoice,
  useInvoiceStatus,
} from "@/data/queries";
import type { Invoice } from "@/data/types";
import { useLocale } from "@/hooks/use-locale";
import { formatEur, formatNumber, formatSats, satsToEur } from "@/lib/format";
import { haptics } from "@/lib/haptics";
import { openWeb } from "@/lib/open-link";
import { m } from "@/paraglide/messages.js";
import { celebrate, showToast } from "@/stores/feedback";
import { ink, PAD } from "@/theme/tokens";

const PRESETS = [1000, 5000, 21_000] as const;
const QR_SIZE = 232;

const styles = StyleSheet.create({
  block: { gap: 14, paddingHorizontal: PAD },
  centre: { alignItems: "center", gap: 14, paddingHorizontal: PAD },
  check: {
    alignItems: "center",
    backgroundColor: ink.sun,
    borderRadius: 44,
    height: 88,
    justifyContent: "center",
    width: 88,
  },
  row: { alignItems: "center", flexDirection: "row", gap: 12 },
  waiting: { alignItems: "center", flexDirection: "row", gap: 8 },
});

/** Digits only, as a number; 0 when empty. */
const toSats = (text: string) => Number(text.replaceAll(/\D/gu, "")) || 0;

function Thanks({ amount }: { amount: number }) {
  const locale = useLocale();
  const { close } = useSheet();
  const handleDone = () => close();
  return (
    <Animated.View entering={FadeIn.duration(260)} style={{ gap: 24 }}>
      <View style={[styles.centre, { paddingTop: 44 }]}>
        <Animated.View
          entering={ZoomIn.springify().dampingRatio(0.6)}
          style={styles.check}
        >
          <Check color={ink.sunInk} size={42} strokeWidth={2.6} />
        </Animated.View>
        <Text
          accessibilityRole="header"
          style={{ textAlign: "center" }}
          variant="title"
          weight="semibold"
        >
          {m.donate_thanks_title({}, { locale })}
        </Text>
        <Text style={{ textAlign: "center" }} tone="soft">
          {m.donate_thanks_body(
            { amount: formatSats(amount, locale) },
            { locale }
          )}
        </Text>
      </View>
      <View style={styles.block}>
        <Button
          label={m.common_done({}, { locale })}
          onPress={handleDone}
          size="lg"
        />
      </View>
    </Animated.View>
  );
}

function Pay({ invoice, onBack }: { invoice: Invoice; onBack: () => void }) {
  const locale = useLocale();
  const { rate } = useBundle();
  const uri = `lightning:${invoice.bolt11}`;
  const handleWallet = () => {
    Linking.openURL(uri).catch(() =>
      showToast(m.common_error_title({}, { locale }), "error")
    );
  };
  const handleCopy = async () => {
    await setStringAsync(invoice.bolt11);
    showToast(m.common_copied({}, { locale }), "success");
  };
  return (
    <Animated.View entering={FadeIn.duration(260)} style={{ gap: 20 }}>
      <View style={[styles.centre, { paddingTop: 22 }]}>
        <Animated.View entering={ZoomIn.duration(320)}>
          <QrCode size={QR_SIZE} value={uri.toUpperCase()} />
        </Animated.View>
        <View style={{ alignItems: "center", gap: 2 }}>
          <Text tabular variant="title" weight="bold">
            {formatSats(invoice.amountSats, locale)}
          </Text>
          <Text tabular tone="muted" variant="caption">
            ≈ {formatEur(satsToEur(invoice.amountSats, rate), locale)}
          </Text>
        </View>
        <View style={styles.waiting}>
          <LiveDot />
          <Text tone="muted" variant="callout">
            {m.donate_waiting({}, { locale })}
          </Text>
        </View>
      </View>
      <View style={styles.block}>
        <Button
          icon={Wallet}
          label={m.donate_open_wallet({}, { locale })}
          onPress={handleWallet}
          size="lg"
        />
        <Button
          icon={Copy}
          label={m.donate_copy_invoice({}, { locale })}
          onPress={handleCopy}
          variant="secondary"
        />
        <Button
          haptic="selection"
          label={m.donate_change({}, { locale })}
          onPress={onBack}
          size="sm"
          variant="ghost"
        />
      </View>
    </Animated.View>
  );
}

/**
 * Donating sats: pick an amount, get a Lightning invoice as a QR code and a
 * wallet link, and see it land. Geyser and the Lightning address are there
 * for those who'd rather.
 */
export default function Donate() {
  const locale = useLocale();
  const { rate, settings } = useBundle();
  const create = useDonationInvoice();
  const [preset, setPreset] = useState<number | null>(PRESETS[1]);
  const [custom, setCustom] = useState("");
  const [note, setNote] = useState("");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const status = useInvoiceStatus(invoice?.id ?? null);
  const paid = status.data === "paid";

  useEffect(() => {
    if (paid) {
      haptics.success();
      celebrate("big");
    }
  }, [paid]);

  const amount = preset ?? toSats(custom);

  const handlePreset = (value: number) => () => setPreset(value);
  const handleCustom = () => setPreset(null);
  const handleCreate = () => {
    create.mutate(
      { amount, note },
      {
        onError: () =>
          showToast(m.donate_invoice_failed({}, { locale }), "error"),
        onSuccess: setInvoice,
      }
    );
  };
  const handleBack = () => setInvoice(null);
  const handleCopyAddress = async () => {
    await setStringAsync(settings.lightningAddress);
    showToast(m.common_copied({}, { locale }), "success");
  };
  const handleGeyser = () => {
    openWeb(settings.geyserUrl);
  };

  if (invoice && paid) {
    return (
      <Sheet>
        <Thanks amount={invoice.amountSats} />
      </Sheet>
    );
  }

  if (invoice) {
    return (
      <Sheet>
        <SheetTitle
          eyebrow={m.donate_lightning({}, { locale })}
          title={m.home_support({}, { locale })}
        />
        <Pay invoice={invoice} onBack={handleBack} />
      </Sheet>
    );
  }

  return (
    <Sheet
      footer={
        <Button
          arrow
          disabled={amount <= 0}
          label={m.donate_create(
            { amount: formatSats(amount, locale) },
            { locale }
          )}
          loading={create.isPending}
          onPress={handleCreate}
          size="lg"
        />
      }
    >
      <SheetTitle
        eyebrow={m.donate_lightning({}, { locale })}
        title={m.home_support({}, { locale })}
      />
      <View style={{ gap: 22, paddingTop: 14 }}>
        <View style={styles.block}>
          <Text tone="soft">{m.donate_body({}, { locale })}</Text>
        </View>

        <View style={{ gap: 12 }}>
          <ScrollView
            contentContainerStyle={{ gap: 8, paddingHorizontal: PAD }}
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
          >
            {PRESETS.map((value) => (
              <Chip
                icon={Zap}
                key={value}
                label={formatNumber(value, locale)}
                onPress={handlePreset(value)}
                selected={preset === value}
              />
            ))}
            <Chip
              label={m.donate_custom({}, { locale })}
              onPress={handleCustom}
              selected={preset === null}
            />
          </ScrollView>
          {preset === null ? (
            <Animated.View entering={FadeIn.duration(200)} style={styles.block}>
              <Field
                autoFocus
                end={
                  <Text tone="muted" variant="callout">
                    {m.common_sats({}, { locale })}
                  </Text>
                }
                inputMode="numeric"
                keyboardType="number-pad"
                onChangeText={setCustom}
                placeholder={m.donate_custom_placeholder({}, { locale })}
                value={custom}
              />
            </Animated.View>
          ) : null}
          <Text
            style={{ paddingHorizontal: PAD }}
            tabular
            tone="muted"
            variant="caption"
          >
            ≈ {formatEur(satsToEur(amount, rate), locale)}
          </Text>
        </View>

        <View style={styles.block}>
          <Field
            label={m.donate_note({}, { locale })}
            maxLength={140}
            onChangeText={setNote}
            placeholder={m.donate_note_placeholder({}, { locale })}
            value={note}
          />
        </View>

        <View style={styles.block}>
          <Card padding={16} style={styles.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text tone="muted" variant="capsSmall">
                {m.donate_address({}, { locale })}
              </Text>
              <Text numberOfLines={1} variant="callout" weight="medium">
                {settings.lightningAddress}
              </Text>
            </View>
            <IconButton
              icon={Copy}
              label={m.common_copy({}, { locale })}
              onPress={handleCopyAddress}
              tone="fill"
            />
          </Card>
          <Button
            icon={ExternalLink}
            label={m.donate_geyser({}, { locale })}
            onPress={handleGeyser}
            variant="ghost"
          />
        </View>
      </View>
    </Sheet>
  );
}
