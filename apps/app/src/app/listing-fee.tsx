import { setStringAsync } from "expo-clipboard";
import { useRouter } from "expo-router";
import CircleCheck from "lucide-react-native/icons/circle-check";
import Copy from "lucide-react-native/icons/copy";
import Zap from "lucide-react-native/icons/zap";
import { useEffect, useRef } from "react";
import { Linking, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { Button } from "@/components/button";
import { LiveDot } from "@/components/pulse";
import { QrCode } from "@/components/qr-code";
import { Sheet, SheetTitle, useSheet } from "@/components/sheet";
import { Skeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import {
  useBundle,
  useInvoiceStatus,
  useListingFeeInvoice,
  usePublishListing,
} from "@/data/queries";
import type { Invoice, InvoiceStatus } from "@/data/types";
import { usePendingDraft } from "@/features/town-square/pending-draft";
import { useLocale } from "@/hooks/use-locale";
import {
  formatEur,
  formatNumber,
  middleEllipsis,
  satsToEur,
} from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { durations } from "@/theme/motion";
import { ink, PAD } from "@/theme/tokens";

const QR = 216;

const styles = StyleSheet.create({
  amount: { alignItems: "center", gap: 2 },
  amountLine: { alignItems: "baseline", flexDirection: "row", gap: 6 },
  body: {
    alignItems: "center",
    gap: 18,
    paddingHorizontal: PAD,
    paddingTop: 18,
  },
  invoice: {
    backgroundColor: ink.fill,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  status: { alignItems: "center", flexDirection: "row", gap: 8, minHeight: 24 },
});

interface FeeBodyProps {
  invoice?: Invoice;
  onRetry: () => void;
  status?: InvoiceStatus;
}

/**
 * The invoice, its amount and where it stands. Once it's paid, it
 * publishes the waiting listing, closes and opens My listings.
 */
function FeeBody({ invoice, onRetry, status }: FeeBodyProps) {
  const locale = useLocale();
  const router = useRouter();
  const { close } = useSheet();
  const { rate, settings } = useBundle();
  const publish = usePublishListing();
  const done = useRef(false);
  const fee = settings.listing.feeSats;
  const { mutate } = publish;

  useEffect(() => {
    if (status !== "paid" || done.current) {
      return;
    }
    done.current = true;
    const { draft, set } = usePendingDraft.getState();
    if (draft === null) {
      showToast(m.ts_fee_paid_only({}, { locale }), "success");
      close();
      return;
    }
    mutate(
      { draft },
      {
        onError: () => {
          done.current = false;
          showToast(m.ts_publish_failed({}, { locale }), "error");
        },
        onSuccess: () => {
          set(null);
          showToast(
            m.ts_published({ days: settings.listing.activeDays }, { locale }),
            "success"
          );
          close(() => router.replace("/my-listings"));
        },
      }
    );
  }, [close, locale, mutate, router, settings.listing.activeDays, status]);

  let line = (
    <>
      <LiveDot />
      <Text tone="muted" variant="callout">
        {invoice
          ? m.ts_fee_waiting({}, { locale })
          : m.ts_fee_creating({}, { locale })}
      </Text>
    </>
  );
  if (status === "paid") {
    line = (
      <Animated.View
        entering={FadeIn.duration(durations.base)}
        style={styles.status}
      >
        <CircleCheck color={ink.success} size={18} strokeWidth={2.2} />
        <Text tone="success" variant="callout" weight="medium">
          {m.ts_fee_paid({}, { locale })}
        </Text>
      </Animated.View>
    );
  } else if (status === "expired") {
    line = (
      <>
        <Text tone="danger" variant="callout">
          {m.ts_fee_expired({}, { locale })}
        </Text>
        <Button
          label={m.ts_fee_new_invoice({}, { locale })}
          onPress={onRetry}
          size="sm"
          variant="secondary"
        />
      </>
    );
  }

  return (
    <>
      <SheetTitle
        eyebrow={m.ts_fee_eyebrow({}, { locale })}
        title={m.ts_fee_title({}, { locale })}
      />
      <View style={styles.body}>
        <Text style={{ alignSelf: "stretch" }} tone="soft" variant="callout">
          {m.ts_fee_body(
            {
              fee: `${formatNumber(fee, locale)} sats`,
              free: settings.listing.freeSlots,
            },
            { locale }
          )}
        </Text>
        {invoice ? (
          <Animated.View entering={FadeIn.duration(durations.slow)}>
            <QrCode
              size={QR}
              value={`lightning:${invoice.bolt11}`.toUpperCase()}
            />
          </Animated.View>
        ) : (
          <Skeleton height={QR + 28} radius={20} width={QR + 28} />
        )}
        <View style={styles.amount}>
          <View style={styles.amountLine}>
            <Text tabular variant="title" weight="semibold">
              {formatNumber(fee, locale)}
            </Text>
            <Text tone="muted" variant="callout" weight="medium">
              sats
            </Text>
          </View>
          <Text tabular tone="muted" variant="caption">
            {`≈ ${formatEur(satsToEur(fee, rate), locale)}`}
          </Text>
        </View>
        {invoice ? (
          <View style={styles.invoice}>
            <Text tabular tone="faint" variant="caption">
              {middleEllipsis(invoice.bolt11, 14, 10)}
            </Text>
          </View>
        ) : null}
        <View style={styles.status}>{line}</View>
      </View>
    </>
  );
}

/**
 * The pay sheet for a listing past the free ones: a Lightning invoice to
 * open in a wallet, scan or copy. It watches the invoice and carries on by
 * itself once it's paid.
 */
export default function ListingFeeSheet() {
  const locale = useLocale();
  const invoice = useListingFeeInvoice();
  const { mutate } = invoice;
  const status = useInvoiceStatus(invoice.data?.id ?? null).data;
  const bolt11 = invoice.data?.bolt11;

  useEffect(() => {
    mutate();
  }, [mutate]);

  const handleOpenWallet = () => {
    if (bolt11) {
      Linking.openURL(`lightning:${bolt11}`).catch(() =>
        showToast(m.ts_fee_no_wallet({}, { locale }), "error")
      );
    }
  };
  const handleCopy = () => {
    if (bolt11) {
      setStringAsync(bolt11)
        .then(() => showToast(m.common_copied({}, { locale }), "success"))
        .catch(() => null);
    }
  };
  const settled = status === "paid";

  return (
    <Sheet
      footer={
        <>
          <Button
            arrow
            disabled={!bolt11 || settled}
            icon={Zap}
            label={m.ts_fee_open_wallet({}, { locale })}
            onPress={handleOpenWallet}
          />
          <Button
            disabled={!bolt11 || settled}
            haptic="selection"
            icon={Copy}
            label={m.common_copy({}, { locale })}
            onPress={handleCopy}
            variant="secondary"
          />
        </>
      }
    >
      <FeeBody
        invoice={invoice.data}
        onRetry={() => mutate()}
        status={status}
      />
    </Sheet>
  );
}
