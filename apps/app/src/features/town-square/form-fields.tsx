import type { Locale } from "@freemadeira/i18n";
import ArrowLeftRight from "lucide-react-native/icons/arrow-left-right";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Chip } from "@/components/chip";
import { Field } from "@/components/field";
import { PressableScale } from "@/components/pressable-scale";
import { Card } from "@/components/section";
import { Text } from "@/components/text";
// The meeting places on offer, until they come from freehub's settings.
import { MEETING_PLACES } from "@/data/mock/listings";
import { useBundle } from "@/data/queries";
import type { Me, MeetingPlace } from "@/data/types";
import { MeetingMap } from "@/features/town-square/meeting-map";
import { useLocale } from "@/hooks/use-locale";
import { eurToSats, formatEur, formatSats, satsToEur } from "@/lib/format";
import { haptics } from "@/lib/haptics";
import { m } from "@/paraglide/messages.js";
import { showToast } from "@/stores/feedback";
import { ink } from "@/theme/tokens";

const MAX_MEETING = 3;
const MEETING_CHOICES: readonly MeetingPlace[] = Object.values(MEETING_PLACES);
/** The meeting map's card padding. */
const MAP_PAD = 18;

type Unit = "eur" | "sats";

const styles = StyleSheet.create({
  quota: { alignItems: "center", flexDirection: "row", gap: 14 },
  slot: { borderRadius: 3, height: 6, width: 22 },
  slots: { flexDirection: "row", gap: 4 },
  unit: {
    alignItems: "center",
    backgroundColor: ink.fillStrong,
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});

/** Digits only: a price in sats. */
const digits = (text: string) => text.replaceAll(/\D/gu, "");

/** A euro amount as typed, with one separator and two decimals at most, kept with a dot. */
const decimal = (text: string) => {
  const [whole = "", ...rest] = text
    .replaceAll(",", ".")
    .replaceAll(/[^\d.]/gu, "")
    .split(".");
  return rest.length > 0 ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
};

/** How a euro amount reads while typing it: a comma in Portuguese. */
const shown = (text: string, unit: Unit, locale: Locale) =>
  unit === "eur" && locale === "pt" ? text.replace(".", ",") : text;

const toSats = (text: string, unit: Unit, rate: number) => {
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return unit === "sats" ? Math.round(value) : eurToSats(value, rate);
};

/**
 * A price as typed: in sats by default, or in euros, converted at today's
 * rate. Switching units carries the amount across.
 */
export function usePriceInput(initialSats?: number) {
  const { rate } = useBundle();
  const [unit, setUnit] = useState<Unit>("sats");
  const [text, setText] = useState(initialSats ? String(initialSats) : "");
  const sats = toSats(text, unit, rate);

  const onChange = (value: string) =>
    setText(unit === "sats" ? digits(value) : decimal(value));
  const onToggleUnit = () => {
    haptics.selection();
    if (unit === "sats") {
      setText(sats > 0 ? satsToEur(sats, rate).toFixed(2) : "");
      setUnit("eur");
    } else {
      setText(sats > 0 ? String(sats) : "");
      setUnit("sats");
    }
  };

  return { onChange, onToggleUnit, rate, sats, text, unit };
}

/** The price box, with its unit on a pill that switches between sats and euros. */
export function PriceField({
  price,
}: {
  price: ReturnType<typeof usePriceInput>;
}) {
  const locale = useLocale();
  const { onChange, onToggleUnit, rate, sats, text, unit } = price;
  const approx =
    unit === "sats"
      ? formatEur(satsToEur(sats, rate), locale)
      : formatSats(sats, locale);
  return (
    <Field
      end={
        <PressableScale
          accessibilityLabel={m.ts_form_switch_unit(
            { unit: unit === "sats" ? "EUR" : "sats" },
            { locale }
          )}
          accessibilityRole="button"
          haptic={false}
          hitSlop={8}
          onPress={onToggleUnit}
          style={styles.unit}
        >
          <Text style={{ fontSize: 14 }} weight="semibold">
            {unit === "sats" ? "sats" : "EUR"}
          </Text>
          <ArrowLeftRight color={ink.muted} size={14} strokeWidth={2} />
        </PressableScale>
      }
      hint={sats > 0 ? `≈ ${approx}` : undefined}
      keyboardType={unit === "sats" ? "number-pad" : "decimal-pad"}
      label={m.ts_form_price({}, { locale })}
      onChangeText={onChange}
      placeholder="0"
      value={shown(text, unit, locale)}
    />
  );
}

interface MeetingPickerProps {
  onChange: (places: readonly MeetingPlace[]) => void;
  value: readonly MeetingPlace[];
  /** The space it has, card included. */
  width: number;
}

/** Up to three meeting places, picked from the chips and lit on the island. */
export function MeetingPicker({ onChange, value, width }: MeetingPickerProps) {
  const locale = useLocale();
  const handleToggle = (place: MeetingPlace) => {
    if (value.some((each) => each.name === place.name)) {
      onChange(value.filter((each) => each.name !== place.name));
    } else if (value.length >= MAX_MEETING) {
      haptics.warning();
      showToast(m.ts_form_meeting_max({}, { locale }), "info");
    } else {
      onChange([...value, place]);
    }
  };
  return (
    <>
      <Text tone="faint" variant="caption">
        {m.ts_form_meeting_hint({}, { locale })}
      </Text>
      <View style={styles.wrap}>
        {MEETING_CHOICES.map((place) => (
          <Chip
            key={place.name}
            label={place.name}
            onPress={() => handleToggle(place)}
            selected={value.some((each) => each.name === place.name)}
          />
        ))}
      </View>
      <Card padding={MAP_PAD}>
        <MeetingMap named={false} places={value} width={width - MAP_PAD * 2} />
      </Card>
    </>
  );
}

/** Free listings as little bars, the used ones in the sun. */
export function Quota({ fee, quota }: { fee: number; quota: Me["quota"] }) {
  const locale = useLocale();
  const full = quota.used >= quota.free;
  return (
    <Card padding={14} style={styles.quota}>
      <View style={styles.slots}>
        {Array.from({ length: quota.free }, (_slot, index) => (
          <View
            // oxlint-disable-next-line react/no-array-index-key -- slots are only counted
            key={index}
            style={[
              styles.slot,
              {
                backgroundColor: index < quota.used ? ink.sun : ink.fillStrong,
              },
            ]}
          />
        ))}
      </View>
      <Text style={{ flex: 1 }} tone="soft" variant="caption">
        {full
          ? m.ts_quota_full({ fee: formatSats(fee, locale) }, { locale })
          : m.ts_quota({ free: quota.free, used: quota.used }, { locale })}
      </Text>
    </Card>
  );
}
