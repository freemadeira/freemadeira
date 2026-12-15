import { TabScreen } from "@/components/screen";
import { DisclaimerGate } from "@/features/town-square/disclaimer-gate";
import { Market } from "@/features/town-square/market";
import { useLocale } from "@/hooks/use-locale";
import { m } from "@/paraglide/messages.js";
import { useSettings } from "@/stores/settings";

/** Town Square: neighbours selling things for sats, behind its rules on the first visit. */
export default function TownSquareScreen() {
  const locale = useLocale();
  const accepted = useSettings((state) => state.disclaimerAccepted);
  return (
    <TabScreen
      backdrop="townSquare"
      gap={20}
      title={m.tab_town_square({}, { locale })}
    >
      {accepted ? <Market /> : <DisclaimerGate />}
    </TabScreen>
  );
}
